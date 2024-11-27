import {
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectRepository } from "@nestjs/typeorm";
import { FileInfoEntity } from "./entity/file.entity";
import { Repository } from "typeorm";
import {
  FolderInfoEntity,
  FolderStructureInfoEntity,
} from "src/api/folder/entity/folder.entity";
import { CreateFileDto, DownloadFile, UpdateFileDto } from "./dto/file.dto";
import * as path from "path";
import * as fs from "fs";
import { FileNotesEntity } from "./entity/file.entity";
import { PDFDocument } from "pdf-lib";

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
    private readonly folderStructureInfoRepository: Repository<FolderStructureInfoEntity>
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
    const { temp_id, file_name, parent_id, doc_type, file_size } =
      createFileDto;
    console.log("temp_id: ================", temp_id);
    const fileSizeInt = parseInt(file_size);
    const parentFolder = await this.folderInfoRepository.findOne({
      where: { folderId: parent_id },
    });
    if (!parentFolder) {
      throw new NotFoundException("Parent folder not found");
    }
    console.log("temp_id: ================", temp_id);
    const temp_id_string = parseInt(temp_id);
    let file = await this.fileInfoRepository.findOne({
      where: { temp_id: temp_id_string },
    });

    if (!file) {
      throw new NotFoundException("File with temp_id not found");
    }

    file.file_name = file_name;
    file.parent_folder = parentFolder;
    file.doc_type = doc_type;
    file.claim_number = parentFolder.claimNumber;
    file.file_size = fileSizeInt;
    file.modified_date = new Date();

    const savedFile = await this.fileInfoRepository.save(file);
    if (!savedFile) {
      throw new InternalServerErrorException("Failed to upload the file");
    }

    const folderPath = await this.buildFullFolderPath(parent_id);
    // console.log('folderPath: ', folderPath);
    // save the actual file in the filesystem
    const filePath = path.join(folderPath, file_name);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, fileBuffer);

    file.file_path = filePath;
    const saveFile = await this.fileInfoRepository.save(file);

    return saveFile;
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
      where: { file_id: id },
    });
  }

  async mergePdf(downloadFile: DownloadFile): Promise<Buffer> {
    try {
      let filePaths: string[] = [];
      for (const fileId of downloadFile.fileIds) {
        const file = await this.getFilePathById(fileId);
        if (!file || !file.file_path) {
          throw new HttpException(
            `File not found for ID ${fileId}`,
            HttpStatus.NOT_FOUND
          );
        }
        filePaths.push(file.file_path);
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

  async dynamicFileCreation(body: any, fileBuffer: Buffer): Promise<any> {
    try {
      // Look for the parent folder based on claim_number and folder_type
      const parentFolder = await this.folderInfoRepository.findOne({
        where: {
          claimNumber: body.claim_number,
          folderType: body.folder_type,
        },
      });

      // If the parent folder is found, proceed with file creation
      if (parentFolder) {
        const folderPath = await this.buildFullFolderPath(
          parentFolder.folderId
        );

        const createNewFile = {
          claim_number: body.claim_number,
          file_name: body.name,
          file_size: fileBuffer.length,
          doc_type: body.doc_type,
          parentId: parentFolder.folderId,
          file_path: folderPath,
          parent_folder: parentFolder,
        };

        const createFile = this.fileInfoRepository.create(createNewFile);

        // Save the file entity to the database
        const savedFile = await this.fileInfoRepository.save(createFile);

        // Create the directory and write the file to disk
        fs.mkdirSync(path.dirname(folderPath), { recursive: true });
        fs.writeFileSync(folderPath, fileBuffer);

        if (!savedFile) {
          throw new InternalServerErrorException("Failed to upload the file");
        }

        return savedFile;
      }

      // Handle case where parent folder is not found, using folder structure info
      const folderStructure = await this.folderStructureInfoRepository.findOne({
        where: { status: "active" },
      });

      if (!folderStructure) {
        throw new InternalServerErrorException(
          "Active folder structure not found"
        );
      }

      // Build folder path based on claim number and folder structure
      const folderPath = this.buildFolderPathBasedOnStructure(
        folderStructure.folderTreeData,
        body.folder_type,
        body.claim_number
      );

      // Create the folder if it doesn't exist
      fs.mkdirSync(folderPath, { recursive: true });

      // Now create the file and return its path
      const filePath = path.join(folderPath, body.name);
      fs.writeFileSync(filePath, fileBuffer);

      return { message: "File uploaded successfully", filePath };
    } catch (error) {
      console.error("Error in dynamicFileCreation:", error);
      throw new InternalServerErrorException(
        "Error occurred while uploading the file"
      );
    }
  }

  // Helper function to find the folder path based on subClaimNumber under 'Claimant'
  private buildFolderPathBasedOnStructure(
    folderTreeData: any,
    folderType: string,
    claimNumber: string
  ): string {
    // Helper function to find the folder path in the structure
    const buildFolderPath = (
      tree: any,
      currentPath: string[],
      targetType: string
    ): string[] | null => {
      for (const [key, value] of Object.entries(tree)) {
        const newPath = [...currentPath, key];
        if (key === targetType) {
          return newPath; // Found the folder type
        }
        if (typeof value === "object" && value !== null) {
          const result = buildFolderPath(value, newPath, targetType);
          if (result) return result;
        }
      }
      return null; // Folder type not found
    };

    // Find the path for the folder type
    const folderPathArray = buildFolderPath(folderTreeData, [], folderType);

    if (!folderPathArray) {
      throw new Error(
        `Folder type "${folderType}" not found in folder tree structure.`
      );
    }

    // Build the final folder path using the base path and claim number
    const basePath = this.configService.get<string>("FOLDERS_BASE_PATH"); // Base folder path
    if (!basePath || !claimNumber) {
      throw new Error("Base path or claim number is missing");
    }

    const newFolderPath = path.join(basePath, claimNumber, ...folderPathArray);

    return newFolderPath;
  }
}
