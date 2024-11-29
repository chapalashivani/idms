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
      let parentFolder = await this.folderInfoRepository.findOne({
        where: {
          claimNumber: body.claim_number,
          folderType: body.folder_type,
          subClaimNumber: body.sub_claim_number || null, // Handle sub-claims
        },
      });

      let folderPath: string;

      // If the parent folder exists, use its path
      if (parentFolder) {
        folderPath = parentFolder.folderPath;
      } else {
        // Handle case where parent folder is not found
        const folderStructure =
          await this.folderStructureInfoRepository.findOne({
            where: { status: "active" },
          });

        if (!folderStructure) {
          throw new InternalServerErrorException(
            "Active folder structure not found"
          );
        }

        // Build folder path dynamically using the folder structure
        folderPath = await this.buildDynamicFolderPath(
          folderStructure.folderTreeData,
          body.folder_type,
          body.claim_number,
          body.sub_claim_number || null, // Include sub-claim if provided
          parentFolder // Pass the parent folder to retrieve claimant name
        );

        // Create the folder on the filesystem if it doesn't exist
        fs.mkdirSync(folderPath, { recursive: true });

        // Save the new folder details to the database
        const newFolder = {
          folderName: path.basename(folderPath), // The folder name
          folderType: body.folder_type,
          claimNumber: body.claim_number,
          subClaimNumber: body.sub_claim_number || null, // Include sub-claim if applicable
          folderPath, // Full folder path
        };

        const createdFolder = this.folderInfoRepository.create(newFolder);
        parentFolder = await this.folderInfoRepository.save(createdFolder);
        console.log(parentFolder);
      }

      // Proceed with file creation
      const filePath = path.join(folderPath, body.name);

      const createNewFile = {
        claim_number: body.claim_number,
        file_name: body.name,
        file_size: fileBuffer.length,
        doc_type: body.doc_type,
        parentId: parentFolder.folderId, // Reference to the parent folder
        file_path: filePath, // Full file path
        parent_folder: parentFolder,
      };

      const createFile = this.fileInfoRepository.create(createNewFile);
      const savedFile = await this.fileInfoRepository.save(createFile);

      // Save the file buffer to the filesystem
      fs.writeFileSync(filePath, fileBuffer);

      if (!savedFile) {
        throw new InternalServerErrorException("Failed to upload the file");
      }

      return savedFile;
    } catch (error) {
      console.error("Error in dynamicFileCreation:", error);
      throw new InternalServerErrorException(
        "Error occurred while uploading the file"
      );
    }
  }

  private async buildDynamicFolderPath(
    folderTreeData: any,
    folderType: string,
    claimNumber: string,
    subClaimNumber: string | null,
    parentFolder: any // Pass the parent folder to retrieve claimant name
  ): Promise<string> {
    // Helper function to recursively find folder type in the structure
    const findFolderPath = (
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
          const result = findFolderPath(value, newPath, targetType);
          if (result) return result;
        }
      }
      return null; // Folder type not found
    };

    // Retrieve the claimant name from folder info based on claim_number
    const claimantFolder = await this.folderInfoRepository.findOne({
      where: { claimNumber: claimNumber, subClaimNumber: subClaimNumber },
    });
    console.log(claimantFolder);

    if (!claimantFolder) {
      throw new Error(
        `Claimant folder not found for claim number ${claimNumber}`
      );
    }

    // Assuming the claimant's name is stored in `claimantName` field
    const claimantName = claimantFolder.folderName; // Adjust based on your schema

    if (!claimantName) {
      throw new Error(
        `Claimant name not found for claim number ${claimNumber}`
      );
    }

    // If subClaimNumber is provided, fetch the sub-claim folder structure
    let folderPathArray: string[] | null;
    if (subClaimNumber) {
      // Look for sub-claim folder structure (folderType should be "Sub Claim")
      const subClaimStructure =
        await this.folderStructureInfoRepository.findOne({
          where: { type: "Sub Claim", status: "active" },
        });

      if (!subClaimStructure) {
        throw new Error("Sub-claim folder structure not found");
      }

      folderPathArray = findFolderPath(
        subClaimStructure.folderTreeData,
        [],
        folderType
      );
      if (!folderPathArray) {
        throw new Error(
          `Sub-claim "${subClaimNumber}" not found in folder structure.`
        );
      }
    } else {
      // If no subClaimNumber is provided, use the main claim structure
      folderPathArray = findFolderPath(folderTreeData, [], folderType);
      if (!folderPathArray) {
        throw new Error(
          `Folder type "${folderType}" not found in folder tree structure.`
        );
      }
    }

    // Build the final folder path using the base path, claim number, and optional sub-claim
    const basePath = this.configService.get<string>("FOLDERS_BASE_PATH"); // Base folder path
    if (!basePath || !claimNumber) {
      throw new Error("Base path or claim number is missing");
    }

    let finalPath = path.join(basePath, claimNumber);

    // Add claimant name as part of the path if subClaimNumber is provided
    if (subClaimNumber) {
      finalPath = path.join(finalPath, claimantName);
    }

    finalPath = path.join(finalPath, ...folderPathArray);
    console.log(finalPath);

    // Remove the last segment if it's the sub-claim folder itself (e.g., "212121")
    const pathSegments = finalPath.split(path.sep); // Split the path into its segments
    if (
      subClaimNumber &&
      pathSegments[pathSegments.length - 1] === subClaimNumber
    ) {
      // If the last segment matches the subClaimNumber, remove it
      pathSegments.pop();
    }

    // Rebuild the path after removing the unnecessary last segment
    finalPath = path.join(...pathSegments);

    return finalPath;
  }
}
