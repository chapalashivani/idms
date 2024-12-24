import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { FileInfoEntity, TempFileEntity } from "./entity/file.entity";
import { Repository } from "typeorm";
import {
  FolderInfoEntity,
  FolderStructureInfoEntity,
  MasterFolderEntity,
} from "src/api/folder/entity/folder.entity";
import { CreateFileDto, DownloadFile, UpdateFileDto } from "./dto/file.dto";
import * as path from "path";
import * as fs from "fs";
import { FileNotesEntity } from "./entity/file.entity";
import { PDFDocument } from "pdf-lib";
import * as mkdirp from "mkdirp";
import { FolderConfigEntity } from "../folder_config/entity/folder_config.entity";
import { v4 as uuidv4 } from "uuid";
import { WritableStreamBuffer } from "stream-buffers";
import * as archiver from 'archiver';
import { PassThrough } from 'stream'

@Injectable()
export class FileService {
  private readonly basePath: string;
  private readonly storagePath = path.resolve(
    __dirname,
    "..",
    "..",
    "..",
    "storage"
  );

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(FileInfoEntity)
    private readonly fileInfoRepository: Repository<FileInfoEntity>,
    @InjectRepository(FolderInfoEntity)
    private readonly folderInfoRepository: Repository<FolderInfoEntity>,
    @InjectRepository(FileNotesEntity)
    private readonly noteRepository: Repository<FileNotesEntity>,
    @InjectRepository(FolderStructureInfoEntity)
    private readonly folderStructureInfoRepository: Repository<FolderStructureInfoEntity>,
    @InjectRepository(MasterFolderEntity)
    private readonly masterFolderRepository: Repository<MasterFolderEntity>,
    @InjectRepository(FolderConfigEntity)
    private readonly folderConfigRepository: Repository<FolderConfigEntity>,
    @InjectRepository(TempFileEntity)
    private readonly tempFileRepository: Repository<TempFileEntity>
  ) {
    this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
  }

  private async buildFullFolderPath(folderId: string): Promise<string> {
    const folder = await this.folderInfoRepository.findOne({
      where: { folderId },
    });
    if (!folder) {
      throw new NotFoundException(`Folder with id ${folderId} does not exist`);
    }

    // If it's a root folder (no parentId), return its path directly
    if (!folder.parentId) {
      return path.join(this.basePath, `${folder.folderName}`);
    }

    // Recursively build the path for parent folders
    const parentFolderPath = await this.buildFullFolderPath(folder.parentId);

    return path.join(parentFolderPath, `${folder.folderName}`);
  }

  async uploadFile(
    createFileDto: CreateFileDto,
    fileBuffer: Buffer
  ): Promise<FileInfoEntity> {
    try {
      const {
        file_name,
        parent_id,
        doc_type,
        file_size,
      } = //temp_id
        createFileDto;

      const existingFile = await this.fileInfoRepository.findOne({
        where: { file_name: file_name, parent_folder: { folderId: parent_id } },
      });

      if (existingFile) {
        throw new ConflictException(
          "File with the same name already exists in the specified parent folder."
        );
      }

      const fileSizeInt = parseInt(file_size);
      const parentFolder = await this.folderInfoRepository.findOne({
        where: { folderId: parent_id },
      });
      if (!parentFolder) {
        throw new NotFoundException("Parent folder not found");
      }
      const uniqueId = uuidv4();

      const numericId = parseInt(uniqueId.replace(/-/g, ""), 16);
    
      const newFile = new FileInfoEntity();
      newFile.file_id=numericId
      newFile.file_name = file_name;
      newFile.parent_folder = parentFolder;
      newFile.doc_type = doc_type;
      newFile.claim_number = parentFolder.claimNumber;
      newFile.file_size = fileSizeInt;
      newFile.modified_date = new Date();
      console.log("file id",newFile.file_id)


      const savedFile = await this.fileInfoRepository.save(newFile);
      if (!savedFile) {
        throw new InternalServerErrorException("Failed to upload the file");
      }

      const filePath = path.join(
        this.basePath,
        parentFolder.folderPath,
        file_name
      );
      await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
      await fs.promises.writeFile(filePath, fileBuffer);

      newFile.file_path = path.join(parentFolder.folderPath, file_name);
      const saveFile = await this.fileInfoRepository.save(newFile);

      return saveFile;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async findFileById(file_id: number): Promise<FileInfoEntity> {
    const file = await this.fileInfoRepository.findOne({
      where: { file_id },
      relations: ["parentFolder"],
    });
    if (!file) {
      throw new NotFoundException("File not found");
    }
    return file;
  }

  async updateFile(
    fileId: number,
    updateFileDto: UpdateFileDto
  ): Promise<FileInfoEntity> {
    const file = await this.findFileById(fileId);
    if (!file) {
      throw new NotFoundException("File not found");
    }

    Object.assign(file, updateFileDto);
    file.modified_date = new Date();

    return await this.fileInfoRepository.save(file);
  }

  async deleteFile(fileId: number): Promise<void> {
    const file = await this.findFileById(fileId);
    if (!file) {
      throw new NotFoundException("File not found");
    }

    const filePath = path.join(
      this.basePath,
      file.parent_folder.folderId,
      file.file_name
    );
    fs.unlinkSync(filePath);

    await this.fileInfoRepository.remove(file);
  }

  async findFolderIdByClaimAndFileType(
    claimNumber: string,
    fileType: string
  ): Promise<any> {
    const folderInfo = await this.folderInfoRepository.find({
      where: { claimNumber: claimNumber, folderType: fileType },
    });

    if (!folderInfo) {
      // later replace with creating such a folder logic here
      throw new NotFoundException(
        `Folder of type ${fileType} with claim.no: ${claimNumber} is not found`
      );
    }

    return folderInfo;
  }

  async uploadToSourceDir(file: Express.Multer.File): Promise<string> {
    try {
      const filePath = path.join(this.storagePath);
      fs.writeFileSync(filePath, file.buffer);

      return filePath;
    } catch (error) {
      throw new InternalServerErrorException("Failed to upload into SourceDir");
    }
  }

  async addNote(
    file_id: number,
    title: string,
    description: string,
    updatedBy: string
  ) {
    const file = await this.fileInfoRepository.findOne({ where: { file_id } });

    if (!file) {
      throw new NotFoundException(`File with ID ${file_id} not found`);
    }

    const newNote = this.noteRepository.create({
      title,
      description,
      updatedBy,
      updatedAt: new Date(),
      parentFile: file,
      // parentType: parentType
    });

    return this.noteRepository.save(newNote);
  }

  async editNote(
    note_id: string,
    title: string,
    description: string,
    updatedBy: string
  ) {
    const note = await this.noteRepository.findOne({
      where: { noteId: note_id },
    });

    if (!note) {
      throw new NotFoundException(`Note with ID ${note_id} not found`);
    }

    note.title = title;
    note.description = description;
    note.updatedBy = updatedBy;

    return this.noteRepository.save(note);
  }

  async getFileNotes(file_id: number) {
    const notes = await this.noteRepository.find({
      where: { parentFile: { file_id } },
      relations: ["parentFile"],
    });

    if (!notes) {
      throw new NotFoundException("No notes found");
    }

    return notes;
  }

  async deleteFileNotes(noteId: string) {
    const note = await this.noteRepository.findOne({ where: { noteId } });

    if (!note) {
      throw new NotFoundException("Note not found");
    }

    await this.noteRepository.delete({ noteId });
  }

  async getFilePathById(id: number): Promise<any> {
    return await this.fileInfoRepository.findOne({
      where: { temp_id: id },
    });
  }

  async mergePdf(downloadFile: DownloadFile): Promise<Buffer> {
    try {
      let filePaths: string[] = [];
      for (const fileId of downloadFile.temp_id) {
        const file = await this.getFilePathById(fileId);
        if (!file || !file.file_path) {
          throw new HttpException(
            `File not found for ID ${fileId}`,
            HttpStatus.NOT_FOUND
          );
        }
       
        filePaths.push(path.join(this.basePath, file.file_path));
      }

      const mergedPdf = await PDFDocument.create();

      for (const filePath of filePaths) {
        const pdfBytes = fs.readFileSync(filePath);
        const pdfDoc = await PDFDocument.load(pdfBytes);

        const copiedPages = await mergedPdf.copyPages(
          pdfDoc,
          pdfDoc.getPageIndices()
        );
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }

      const pdf = await mergedPdf.save();
      const pdfBuffer = Buffer.from(pdf);
      return pdfBuffer;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async createZip(tempIds: number[]): Promise<Buffer> {
    try {
      const filesToZip: { name: string; path: string }[] = [];
  
      // Gather files based on the tempIds
      for (const fileId of tempIds) {
        const file = await this.getFilePathById(fileId); // Assume this returns file details
        if (!file || !file.file_path) {
          throw new Error(`File not found for ID ${fileId}`);
        }
  
        filesToZip.push({
          name: path.basename(file.file_path), // The file name inside the ZIP
          path: path.join(this.basePath, file.file_path), // Full file path
        });
      }
  
      // Create ZIP buffer using archiver and PassThrough
      const buffer = await new Promise<Buffer>((resolve, reject) => {
        const output = new PassThrough(); // Write ZIP data into a buffer
        const archive = archiver("zip", { zlib: { level: 9 } }); // High compression level
  
        archive.pipe(output); // Pipe archive data to buffer
  
        // Add files to the ZIP archive
        filesToZip.forEach((file) => {
          archive.file(file.path, { name: file.name });
        });
  
        archive.finalize(); // Finalize the archive (no more files)
  
        const chunks: Buffer[] = [];
        output.on('data', (chunk) => chunks.push(chunk)); // Collect chunks of the ZIP file
        output.on('end', () => resolve(Buffer.concat(chunks))); // Resolve with the full buffer
        output.on('error', (err) => reject(err)); // Handle errors
      });
  
      return buffer; // Return the ZIP file buffer
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
  
  

  async buildDynamicFolderPathAndCreate(
    body: any,
    fileBuffer: Buffer
  ): Promise<any> {
    try {
      let folderPath;
      let parentFolder;
      if (!body.claim_number) {
        throw new HttpException(
          `Claim number can't be empty`,
          HttpStatus.BAD_REQUEST
        );
      }
      if (body.folder === "Incident Detail") {
        body.folder = null;
      }

      const file = await this.fileInfoRepository.findOne({
        where: {
          claim_number: body.claim_number,
          file_name: body.file_name,
          sub_claim_number: body.sub_claim_number,
        },
      });
      if (file) {
        throw new ConflictException(
          `File "${body.file_name}" already exists in the specified path.`
        );
      }
      const rootFolder = await this.folderInfoRepository.findOne({
        where: { claimNumber: body.claim_number },
      });
      if (!rootFolder) {
        const tempFolder = await this.folderInfoRepository.findOne({
          where: { folderName: "temp" },
        });

        const tempFilePath = path.join(
          this.basePath,
          "temp",
          `${body.claim_number}`
        );
        await fs.promises.mkdir(tempFilePath, { recursive: true });
        const filePath = path.join(tempFilePath, body.file_name);
        await fs.promises.writeFile(filePath, fileBuffer);
        const tempClaimfolder = this.folderInfoRepository.create({
          folderName: `${body.claim_number}`,
          parentId: tempFolder.folderId,
          folderType: "temp",
          claimNumber: null,
          subClaimNumber: null,
          folderPath: path.join("temp", `${body.claim_number}`),
          dateCreated: new Date(),
          dateModified: new Date(),
        });

        const savedTempFolder =
          await this.folderInfoRepository.save(tempClaimfolder);
        const createTempFile = this.fileInfoRepository.create({
          file_id: body.claim_number,
          file_name: body.file_name,
          file_type: body.doc_type,
          parent_folder: savedTempFolder,
          modified_date: new Date(),
          file_path: path.join("temp", `${body.claim_number}`, body.file_name),
        });
        const savedTempFile =
          await this.fileInfoRepository.save(createTempFile);
        return savedTempFile;
      }
      const folder_type = await this.folderConfigRepository.findOne({
        where: { file_type: body.file_type },
      });

      parentFolder = await this.folderInfoRepository.findOne({
        where: {
          claimNumber: body.claim_number,
          folderType: folder_type.folder_type,
          subClaimNumber: body.sub_claim_number,
        },
      });

      if (parentFolder) {
        folderPath = path.join(
          this.basePath,
          parentFolder.folderPath,
          body.folder || ""
        );
        await fs.promises.mkdir(folderPath, { recursive: true });
        const filePath = path.join(folderPath, body.file_name);
        await fs.promises.writeFile(filePath, fileBuffer);
        const finalPath = path.join(
          parentFolder.folderPath,
          body.folder || "",
          body.file_name
        );
        const createFile = this.fileInfoRepository.create({
          file_name: body.file_name,
          parent_folder: parentFolder,
          doc_type: body.doc_type,
          claim_number: body.claim_number,
          sub_claim_number: body.sub_claim_number,
          file_size: body.fileSizeInt,
          modified_date: new Date(),
          file_path: finalPath,
        });

        const savedFile = await this.fileInfoRepository.save(createFile);
        return savedFile;
      } else {
        let masterFolder;
        if (!body.sub_claim_number) {
          masterFolder = await this.masterFolderRepository.findOne({
            where: {
              claimNumber: body.claim_number,
              folderName: folder_type.folder_type,
            },
          });
        } else {
          masterFolder = await this.masterFolderRepository.findOne({
            where: {
              claimNumber: body.claim_number,
              folderName: folder_type.folder_type,
              subClaimNumber: body.sub_claim_number,
            },
          });
        }

        if (!masterFolder) {
          throw new NotFoundException(
            `Folder type "${body.file_type}" not found for claim number "${body.claim_number}"`
          );
        }

        folderPath = path.join(masterFolder.folderPath, body.folder || "");
        parentFolder = masterFolder;
      }

      const pathSegments = folderPath.split(path.sep);
      let currentPath = "";
      let parentId: string | null = null;
      let parentPath;

      for (const segment of pathSegments) {
        if (!segment) continue;

        currentPath = path.join(currentPath, segment);
        let folder = await this.folderInfoRepository.findOne({
          where: { folderPath: currentPath },
        });

        const folderName = segment
          .toLowerCase()
          .split("_")
          .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
          .join(" ");

        let folder_type;
        if (segment.toLowerCase().startsWith("claimant_")) {
          folder_type = "Claimant";
        } else {
          folder_type = segment
            .toLowerCase()
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
        }
        if (!folder) {
          folder = this.folderInfoRepository.create({
            folderName: folderName,
            parentId,
            folderType: folder_type,
            claimNumber: body.claim_number,
            subClaimNumber: body.sub_claim_number || null,
            folderPath: currentPath,
            dateCreated: new Date(),
            dateModified: new Date(),
          });

          folder = await this.folderInfoRepository.save(folder);
        }

        parentId = folder.folderId;
        parentPath = folder;
      }

      let filePath = path.join(folderPath, body.file_name);
      const finalPath = path.join(folderPath, body.file_name);
      if (!path.isAbsolute(filePath)) {
        filePath = path.resolve(this.basePath, filePath);
      }

      await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
      await fs.promises.writeFile(filePath, fileBuffer);

      const uniqueId = uuidv4();

      const numericId = parseInt(uniqueId.replace(/-/g, ""), 16);
      // console.log(parentPath)

      const createFile = this.fileInfoRepository.create({
        file_id: numericId,
        file_name: body.file_name,
        parent_folder: parentPath,
        doc_type: body.doc_type,
        claim_number: body.claim_number,
        sub_claim_number: body.sub_claim_number,
        file_size: body.fileSizeInt,
        modified_date: new Date(),
        file_path: finalPath,
      });

      const savedFile = await this.fileInfoRepository.save(createFile);
      return savedFile;
    } catch (error) {
      console.log(error);
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
