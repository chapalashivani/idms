import {
  Body,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  FolderFaceSheetEntity,
  FolderInfoEntity,
  FolderNotesEntity,
  FolderStructureInfoEntity,
} from "./entity/folder.entity";
import { IsNull, Repository } from "typeorm";
import {
  CreateFolderDto,
  CreateSubClaimFolderDto,
  FolderStructureInfoDTO,
} from "./dto/folder.dto";
import * as fs from "fs";
import * as path from "path";
import { v4 as uuidv4 } from "uuid";
import { ConfigService } from "@nestjs/config";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import * as archiver from "archiver";
import { Response } from "express";

@Injectable()
export class FolderService {
  private readonly basePath: string;

  constructor(
    @InjectRepository(FolderStructureInfoEntity)
    private readonly folderStructureInfoRepository: Repository<FolderStructureInfoEntity>,
    @InjectRepository(FolderInfoEntity)
    private readonly folderInfoRepository: Repository<FolderInfoEntity>,
    @InjectRepository(FolderNotesEntity)
    private readonly noteRepository: Repository<FolderNotesEntity>,
    @InjectRepository(FolderFaceSheetEntity)
    private readonly folderFaceSheetRepository: Repository<FolderFaceSheetEntity>,
    private readonly configService: ConfigService,
    private readonly i18n: I18nIdmsService
  ) {
    this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
  }

  // helper function to build the full folder path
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

  async checkIfFolderTypeExistsInFolderTreeStructure(
    folderTree: any,
    sub_folder_type: string
  ): Promise<any> {
    if (folderTree[sub_folder_type]) {
      console.log("entering subfolderTreetype: ", folderTree[sub_folder_type]);
      return folderTree[sub_folder_type];
    }

    // Recursively search through the folder tree
    for (let key in folderTree) {
      if (typeof folderTree[key] === "object") {
        console.log("folderTree key for loop: ", folderTree[key]);
        const result = await this.checkIfFolderTypeExistsInFolderTreeStructure(
          folderTree[key],
          sub_folder_type
        );
        console.log("RESULT:================>", result);
        if (result) {
          return result; // Return the found sub-folder structure
        }
      }
    }

    return null;
  }

  async createFolderStructureInfo(
    folderTreeData: object,
    version: string
  ): Promise<FolderStructureInfoEntity> {
    const existingFolder = await this.folderStructureInfoRepository.findOne({
      where: { version },
    });
    if (existingFolder) {
      throw new ConflictException(
        `Version ${version} already exists. Please use a unique version`
      );
    }

    const newFolder = this.folderStructureInfoRepository.create({
      folderTreeData: JSON.stringify(folderTreeData),
      version: version,
      status: "inactive",
    });

    return this.folderStructureInfoRepository.save(newFolder);
  }

  async getFolderStructureDetails(): Promise<FolderStructureInfoEntity[]> {
    return this.folderStructureInfoRepository.find();
  }

  async getFolderByVersion(
    version: string
  ): Promise<FolderStructureInfoEntity> {
    const folderTreeData = await this.folderStructureInfoRepository.findOne({
      where: { version },
    });
    if (!folderTreeData) {
      throw new NotFoundException(`No data with ${version} exists`);
    }

    return folderTreeData;
  }

  async createFolder(createFolderDto: any): Promise<FolderInfoEntity> {
    console.log("hi");
    const { folderName, parentId, folderType, claimNumber } = createFolderDto;

    const folderId = uuidv4();

    if (parentId) {
      const parentFolder = await this.folderInfoRepository.findOne({
        where: { folderId: parentId },
      });
      if (!parentFolder) {
        throw new ConflictException("Parent folder does not exist");
      }
    }

    const folder = this.folderInfoRepository.create({
      folderId,
      folderName,
      parentId: parentId || null,
      folderType,
      claimNumber,
      dateCreated: new Date(),
      dateModified: new Date(),
    });

    await this.folderInfoRepository.save(folder);

    const folderPath = await this.buildFullFolderPath(folderId);

    const folderWithPath = await this.folderInfoRepository.update(
      { folderId: folderId },
      {
        folderPath: folderPath,
      }
    );

    fs.mkdirSync(folderPath, { recursive: true });

    return folder;
  }

  async deleteFolder(folderId: string): Promise<string> {
    const folderPath = await this.buildFullFolderPath(folderId);
    try {
      if (fs.existsSync(folderPath)) {
        fs.rmSync(folderPath, { recursive: true, force: true });
      }
    } catch (error) {
      throw new InternalServerErrorException(
        "Failed to delete from filesystem: ${error.message}"
      );
    }

    const existingFolder = await this.folderInfoRepository.findOne({
      where: { folderId },
    });
    if (!existingFolder) {
      throw new NotFoundException(
        `The folder with id ${existingFolder} does not exist`
      );
    }

    await this.deleteChildFolders(folderId);
    // file deleting logic will come here

    await this.folderInfoRepository.delete({ folderId });

    return `Folder with id ${folderId} deleted successfully`;
  }

  private async deleteChildFolders(parentId: string): Promise<void> {
    const childFolders = await this.folderInfoRepository.find({
      where: { parentId },
    });
    for (const childFolder of childFolders) {
      // remove from filesystem
      const folderPath = await this.buildFullFolderPath(childFolder.folderId);
      if (fs.existsSync(folderPath)) {
        fs.rmSync(folderPath, { recursive: true, force: true });
      }

      await this.deleteChildFolders(childFolder.folderId);
      await this.folderInfoRepository.delete({
        folderId: childFolder.folderId,
      });
    }
  }

  async createClaimFolder(claimNumber: string, version: string): Promise<void> {
    // check if claim folder already exists
    const existingClaimFolder = await this.folderInfoRepository.findOne({
      where: { folderName: claimNumber },
    });
    if (existingClaimFolder) {
      throw new ConflictException(
        `A folder with claim number ${claimNumber} already exists`
      );
    }

    // retrieve the folder structure for a given folder
    const folderStructure = await this.getFolderByVersion(version);
    if (!folderStructure) {
      throw new NotFoundException(
        `No folder structure found for version ${version}`
      );
    }

    // parse the folder structure data
    const folderTreeData: any = folderStructure.folderTreeData; // JSON.parse(folderStructure.folderTreeData);

    // create root claim folder
    const rootFolderDto = {
      folderName: claimNumber,
      folderType: "Claim",
      parentId: null,
      claimNumber: claimNumber,
    };

    const rootFolder = await this.createFolder(rootFolderDto);

    await this.createSubFolders(
      folderTreeData.Claim,
      rootFolder.folderId,
      claimNumber
    );
  }

  private async createSubFolders(
    treeData: any,
    parentId: string,
    claimNumber: string
  ): Promise<void> {
    for (const folderType in treeData) {
      const folderDto = {
        folderName: folderType,
        folderType: folderType,
        parentId: parentId,
        claimNumber: claimNumber,
      };

      const createFolder = await this.createFolder(folderDto);

      if (Object.keys(treeData[folderType]).length > 0) {
        await this.createSubFolders(
          treeData[folderType],
          createFolder.folderId,
          claimNumber
        );
      }
    }
  }

  async getClaimTreeStructure(claimNumber: string): Promise<any> {
    const rootFolder = await this.folderInfoRepository
      .createQueryBuilder("folder")
      .where("folder.parentId IS NULL AND folder.claimNumber = :claimNumber", {
        claimNumber,
      })
      .leftJoinAndSelect("folder.files", "files") // Adjust if you need relations
      .getMany();

    // console.log('rootFolder:', rootFolder);

    if (!rootFolder) {
      throw new NotFoundException(
        `No root folder found for claim number ${claimNumber}`
      );
    }

    // recursively build the tree structure starting from the root folder
    const folderTree = await this.buildFolderTree(rootFolder[0]);

    return folderTree;
  }

  async renameFolder(
    folder_id: string,
    folder_new_name: string
  ): Promise<void> {
    console.log("folder_id: ", folder_id);
    console.log("folder_new_name: ", folder_new_name);

    const folderRecord = await this.folderInfoRepository.findOne({
      where: { folderId: folder_id },
    });

    console.log("folderRecord: ", folderRecord);

    if (!folderRecord) {
      throw new NotFoundException(`Folder with ID ${folder_id} not found`);
    }

    const oldFolderName = folderRecord.folderName;
    const oldFolderPath = await this.buildFullFolderPath(folderRecord.folderId);
    console.log("oldFolderPath: ", oldFolderPath);

    folderRecord.folderName = folder_new_name;

    await this.folderInfoRepository.save(folderRecord);

    const newFolderPath = path.join(
      path.dirname(oldFolderPath),
      folder_new_name
    );

    try {
      if (fs.existsSync(oldFolderPath)) {
        fs.renameSync(oldFolderPath, newFolderPath);
      } else {
        throw new NotFoundException(
          `Folder in file storage not found at path: ${oldFolderPath}`
        );
      }
    } catch (error) {
      throw new ConflictException(
        `Failed to rename folder in file system: ${error.message}`
      );
    }
  }

  async getSubFolderTreeStructure(
    claim_number: string,
    sub_folder_type: string
  ): Promise<any> {
    const subFolder = await this.folderInfoRepository
      .createQueryBuilder("folder")
      .where("folder.folderType = :sub_folder_type", { sub_folder_type })
      .leftJoinAndSelect("folder.files", "files")
      .getMany();

    if (!subFolder) {
      throw new NotFoundException(
        `No root folder found for claim number ${claim_number}`
      );
    }

    const folderTree = await this.buildFolderTree(subFolder[0]);

    return folderTree;
  }

  private async buildFolderTree(folder: FolderInfoEntity): Promise<any> {
    // fetch child folders of the current folder
    const childFolders = await this.folderInfoRepository.find({
      where: { parentId: folder.folderId },
      relations: ["files"],
    });

    // console.log('childFolders: ', childFolders);

    const folderNode = {
      id: folder.folderId,
      name: folder.folderName,
      files: folder.files.map((file) => ({
        id: file.file_id,
        name: file.file_name,
        type: file.doc_type,
        size: file.file_size,
      })),
      children: [],
    };

    // console.log('folderNode: ',folderNode);

    for (const childFolder of childFolders) {
      const childTree = await this.buildFolderTree(childFolder);
      folderNode.children.push(childTree);
    }

    return folderNode;
  }

  async getLatestClaimNumbers(): Promise<string[]> {
    const tempFolder = await this.folderInfoRepository.findOne({
      where: { claimNumber: "temp", folderName: "temp" },
      select: ["claimNumber"],
    });

    if (!tempFolder) {
      throw new NotFoundException("temp folder not found");
    }

    const latestClaimNumbers = await this.folderInfoRepository.find({
      where: { folderType: "Claim" },
      order: { dateCreated: "DESC" },
      take: 10,
      select: ["claimNumber"],
    });

    const result = [];
    if (tempFolder) {
      result.push(tempFolder.claimNumber);
    }

    result.push(...latestClaimNumbers.map((folder) => folder.claimNumber));

    return result;
  }

  async searchClaimNumber(claimNumber: string): Promise<string> {
    const claimFolder = await this.folderInfoRepository.findOne({
      where: { claimNumber: claimNumber, folderType: "Claim" },
    });

    if (!claimFolder) {
      throw new NotFoundException(`Claim ${claimNumber} not found`);
    }

    return claimFolder.claimNumber;
  }

  async addNote(
    folderId: string,
    title: string,
    description: string,
    updatedBy: string
  ) {
    const folder = await this.folderInfoRepository.findOne({
      where: { folderId },
    });

    if (!folder) {
      throw new NotFoundException(`File with ID ${folder} not found`);
    }

    const newNote = this.noteRepository.create({
      title,
      description,
      updatedBy,
      updatedAt: new Date(),
      parentFolder: folder,
      // parentType: parentType
    });

    return this.noteRepository.save(newNote);
  }

  async getFolderNotes(folderId: string) {
    const notes = await this.noteRepository.find({
      where: { parentFolder: { folderId } },
      relations: ["parentFolder"],
    });

    if (!notes) {
      throw new NotFoundException("No notes found");
    }

    return notes;
  }

  async deleteFolderNote(noteId: string) {
    const note = await this.noteRepository.findOne({ where: { noteId } });

    if (!note) {
      throw new NotFoundException("No note found");
    }

    await this.noteRepository.delete({ noteId });
  }

  async getBasicInformation(claimNumber: string) {
    // console.log(`fetching data for ${claimNumber}`)
    const basicInformationFullData =
      await this.folderFaceSheetRepository.findOne({
        where: { claim_number: claimNumber },
      });
    // console.log('basicInformation: ', basicInformationFullData)
    if (!basicInformationFullData) {
      throw new NotFoundException("Basic information not found");
    }

    const fieldsToCheckNoOfSubclaims = [
      "subclaim_number_1",
      "subclaim_number_2",
      "subclaim_number_3",
      "subclaim_number_4",
      "subclaim_number_5",
    ];
    const fieldsToCheckClaimantName = [
      "claimant_name_1",
      "claimant_name_2",
      "claimant_name_3",
      "claimant_name_4",
      "claimant_name_5",
    ];
    const fieldsToCheckSubClaimLossType = [
      "subclaim_loss_type_1",
      "subclaim_loss_type_2",
      "subclaim_loss_type_3",
      "subclaim_loss_type_4",
      "subclaim_loss_type_5",
    ];

    let noOfSubClaims = 0;
    let claimantNames: string[] = [];
    let subClaimLossType: string[] = [];

    fieldsToCheckNoOfSubclaims.forEach((field) => {
      if (
        basicInformationFullData[field] !== null &&
        basicInformationFullData[field] !== undefined
      ) {
        noOfSubClaims += 1;
      }
    });

    fieldsToCheckClaimantName.forEach((field) => {
      if (
        basicInformationFullData[field] !== null &&
        basicInformationFullData[field] !== undefined
      ) {
        claimantNames.push(basicInformationFullData[field]);
      }
    });

    fieldsToCheckSubClaimLossType.forEach((field) => {
      if (
        basicInformationFullData[field] !== null &&
        basicInformationFullData[field] !== undefined
      ) {
        subClaimLossType.push(basicInformationFullData[field]);
      }
    });

    // console.log('noOfSubclaims: ', noOfSubClaims )
    // console.log('claimantNames: ', claimantNames )
    // console.log('subClaimLossType: ', subClaimLossType )

    const basicInformation = {
      incidentNumber: basicInformationFullData.incident_number,
      incidentDate: basicInformationFullData.incident_date,
      insuredName: basicInformationFullData.insured_name,
      reportedDate: basicInformationFullData.claim_reported_date,
      noOfSubClaims: noOfSubClaims,
      claimantNames: claimantNames,
      policyNumber: basicInformationFullData.policy_number,
      vinNumber: basicInformationFullData.vehicle_vin,
      claimTypes: subClaimLossType,
      dateCreated: basicInformationFullData.created_date,
      dateModified: basicInformationFullData.modified_date,
      size: "50kb",
    };

    return basicInformation;
  }

  async createSubFolderTree(
    version: string,
    claim_number: string,
    parent_id: string,
    sub_folder_type: string,
    custom_data: string
  ): Promise<void> {
    const folderTreeData = await this.folderStructureInfoRepository.findOne({
      where: { version },
    });
    if (!folderTreeData) {
      throw new NotFoundException(`No tree with ${version} exists`);
    }

    const parentFolder = await this.folderInfoRepository.findOne({
      where: { folderId: parent_id },
    });
    if (!parentFolder) {
      throw new NotFoundException(
        `Parent folder with ID ${parent_id} not found`
      );
    }

    const new_folder_name = `${sub_folder_type} - ${custom_data}`;

    const existingSubFolder = await this.folderInfoRepository.findOne({
      where: { folderName: new_folder_name },
    });
    if (existingSubFolder) {
      throw new ConflictException(
        `Subfolder with name ${new_folder_name} already exists`
      );
    }
    console.log(
      "Folder Tree Data: ",
      JSON.stringify(folderTreeData.folderTreeData)
    );
    const subFolderStructure =
      await this.checkIfFolderTypeExistsInFolderTreeStructure(
        folderTreeData,
        sub_folder_type
      );
    // const subFolderStructure = folderTreeData.folderTreeData[sub_folder_type];
    console.log("subFolderStructure: ", subFolderStructure);
    if (!subFolderStructure) {
      throw new NotFoundException(
        `Sub folder type ${sub_folder_type} not found in the folder tree data`
      );
    }

    const folderDto = {
      folderName: new_folder_name,
      folderType: sub_folder_type,
      parentId: parent_id,
      claimNumber: parentFolder.claimNumber,
    };

    const createdFolder = await this.createFolder(folderDto);

    await this.createSubFolders(
      subFolderStructure,
      createdFolder.folderId,
      parentFolder.claimNumber
    );

    // return {  };
  }

  async createSubClaimFolder(
    createSubClaimFolderDto: CreateSubClaimFolderDto
  ): Promise<any> {
    try {
      const parentFolder = await this.folderInfoRepository.findOne({
        where: { folderId: createSubClaimFolderDto.parent_id },
      });
      if (!parentFolder) {
        throw new NotFoundException(
          `Parent folder with ID ${createSubClaimFolderDto.parent_id} not found`
        );
      }
      for (const folder of createSubClaimFolderDto.folders) {
        const new_folder_name = `${folder.folderType} - ${folder.name}`;
        const existingSubFolder = await this.folderInfoRepository.findOne({
          where: { folderName: new_folder_name },
        });
        if (existingSubFolder) {
          throw new ConflictException(
            `Subfolder with name ${new_folder_name} already exists`
          );
        }
        const folderDto = {
          folderName: new_folder_name,
          folderType: folder.folderType,
          parentId: createSubClaimFolderDto.parent_id,
          claimNumber: parentFolder.claimNumber,
        };
        await this.createFolder(folderDto);
      }
      return {
        message: this.i18n.getMessage("res.claimentFolderCreation", "en"),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async zipFolderAndSendResponse(
    folderIds: string[],
    res: Response
  ): Promise<void> {
    try {
      if (!folderIds || !Array.isArray(folderIds) || folderIds.length === 0) {
        throw new HttpException(
          "No folder IDs provided",
          HttpStatus.BAD_REQUEST
        );
      }

      const folderPaths: string[] = [];

      for (const folderId of folderIds) {
        const folder = await this.folderInfoRepository.findOne({
          where: { folderId: folderId },
        });

        if (!folder || !folder.folderPath) {
          throw new HttpException(
            `Folder not found for ID ${folderId}`,
            HttpStatus.NOT_FOUND
          );
        }

        folderPaths.push(folder.folderPath);
      }

      const archive = archiver("zip", { zlib: { level: 9 } });

      const zipName = "downloaded-folders";
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=${zipName}.zip`
      );

      archive.pipe(res);

      for (const folderPath of folderPaths) {
        const folderName = path.basename(folderPath);
        if (fs.existsSync(folderPath)) {
          const stats = fs.statSync(folderPath);
          if (stats.isDirectory()) {
            archive.directory(folderPath, folderName);
            if (fs.readdirSync(folderPath).length === 0) {
              archive.append(null, { name: `${folderName}/` });
            }
          } else if (stats.isFile()) {
            archive.file(folderPath, { name: folderName });
          }
        } else {
          console.error(`Path does not exist: ${folderPath}`);
        }
      }

      archive.on("error", (err) => {
        console.error("Error during archiving:", err);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          message: "Error creating ZIP archive",
          error: err.message,
        });
      });

      await archive.finalize();
    } catch (error) {

      throw new HttpException(
        error.message || "Error creating ZIP archive",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
