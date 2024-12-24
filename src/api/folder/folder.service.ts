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
  MasterFolderEntity,
} from "./entity/folder.entity";
import { IsNull, Like, Repository } from "typeorm";
import {
  CreateFolderDto,
  CreateSubClaimFolderDto,
  FolderStructureInfoDTO,
  updateFolderStructureInfoDTO,
} from "./dto/folder.dto";
import * as fs from "fs";
import * as path from "path";
import { v4 as uuidv4 } from "uuid";
import { ConfigService } from "@nestjs/config";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import * as archiver from "archiver";
import { Response } from "express";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToInstance } from "class-transformer";
import {
  CreateClaimResponseDto,
  FolderName,
  FolderStructureDataByName,
  FolderStructureResponseDto,
} from "./types/folderStructureResponse.type";
import { PaginationResponse } from "src/utility/pagination.response";
import { CreateClaimDto } from "./dto/claimCreation.dto";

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
    @InjectRepository(MasterFolderEntity)
    private readonly masterFolderRepository: Repository<MasterFolderEntity>,
    private readonly configService: ConfigService,
    private readonly i18n: I18nIdmsService
  ) {
    this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
  }

  async listFolderStructure(
    paginationDto: PaginationDto,
    searchInputDto: SearchInputDto
  ) {
    const pagination = paginationDto.paginationMapper();
    const { skip, take } = pagination;
    const filter_input = searchInputDto?.filter;
    const filter = FilterMapper(filter_input, searchInputDto);
    const queryOptions = {
      where: filter,
      skip,
      take,
      order: paginationDto.orderMapper(),
      withDeleted: false,
    };

    const [data, total] =
      await this.folderStructureInfoRepository.findAndCount(queryOptions);

    const transformedData = plainToInstance(FolderStructureResponseDto, data, {
      excludeExtraneousValues: true,
    });
    const send_data = { data: transformedData, total, pagination };
    return PaginationResponse(send_data);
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
    version: string,
    department: string,
    rootFolderName: string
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
      rootFolderName,
      department,
    });

    return this.folderStructureInfoRepository.save(newFolder);
  }

  async getFolderStructureDetails(): Promise<FolderStructureInfoEntity[]> {
    return this.folderStructureInfoRepository.find();
  }

  async getFolderById(id: number): Promise<FolderStructureInfoEntity> {
    const folderTreeData = await this.folderStructureInfoRepository.findOne({
      where: { id },
    });
    if (!folderTreeData) {
      throw new NotFoundException(`No data with ${id} exists`);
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

  async createClaimFolder(createClaimDto: CreateClaimDto): Promise<any> {
    try {
      const { claim_number, claimant_name, sub_claim } = createClaimDto;

      const existingClaimFolder = await this.folderInfoRepository.findOne({
        where: { folderName: `${claim_number}-${claimant_name}` },
      });

      if (existingClaimFolder) {
        throw new ConflictException(
          `A folder with claim number ${claim_number} already exists`
        );
      }

      const folderStructure = await this.folderStructureInfoRepository.findOne({
        where: { status: true, department: createClaimDto.department },
      });

      if (!folderStructure) {
        throw new NotFoundException(
          `No folder structure found for department: ${createClaimDto.department}`
        );
      }

      const mainFolderTree = folderStructure.folderTreeData["children"];
      let subClaimFolderTree;

      mainFolderTree.map((folder) => {
        if (folder.name === "Claimant") subClaimFolderTree = folder.children;
      });

      const folderPath = path.join(
        this.basePath,
        `${claim_number}-${claimant_name}`
      );

      fs.mkdirSync(folderPath, { recursive: true });

      const rootFolder = this.folderInfoRepository.create({
        folderId: uuidv4(),
        folderName: `${claim_number}-${claimant_name}`,
        folderType: "Claim",
        claimNumber: claim_number,
        folderPath: folderPath,
        dateCreated: new Date(),
        dateModified: new Date(),
      });

      const claimFolder = await this.folderInfoRepository.save(rootFolder);

      const masterRootFolder = this.masterFolderRepository.create({
        folderName: `${claim_number}-${claimant_name}`,
        parentFolderId: null,
        folderPath: `${claim_number}-${claimant_name}`,
        folderLevel: 1,
        claimNumber: claim_number,
        dateCreated: new Date(),
        dateModified: new Date(),
      });

      const savedRootFolder =
        await this.masterFolderRepository.save(masterRootFolder);

      await this.processFolderTree(
        mainFolderTree,
        `${claim_number}-${claimant_name}`,
        savedRootFolder.id,
        2,
        claim_number,
        null,
        claimFolder.folderId
      );

      if (sub_claim && sub_claim.length > 0) {
        for (const subClaim of sub_claim) {
          const { sub_claim_number, claimant_name: subClaimantName } = subClaim;

          const subClaimNumber = `${claim_number}-${claimant_name}/claimant_${subClaim.claimant_name}`;

          const subClaimFolder = this.masterFolderRepository.create({
            folderName: `claimant_${subClaimantName}`,
            parentFolderId: savedRootFolder.id,
            folderPath: subClaimNumber,
            folderLevel: 2,
            claimNumber: claim_number,
            subClaimNumber: sub_claim_number,
            dateCreated: new Date(),
            dateModified: new Date(),
          });

          const savedSubClaimFolder =
            await this.masterFolderRepository.save(subClaimFolder);

          const claimantPath = path.join(this.basePath, `${subClaimNumber}`);
          fs.mkdirSync(claimantPath, { recursive: true });

          const subClaimFolderInfo = this.folderInfoRepository.create({
            folderName: `Claimant ${subClaimantName}`,
            folderType: "Claimant",
            parentId: claimFolder.folderId,
            claimNumber: claim_number,
            folderPath: subClaimNumber,
            dateCreated: new Date(),
            dateModified: new Date(),
            subClaimNumber: sub_claim_number,
          });

          await this.folderInfoRepository.save(subClaimFolderInfo);

          await this.processFolderTree(
            subClaimFolderTree,
            subClaimNumber,
            savedSubClaimFolder.id,
            3,
            claim_number,
            sub_claim_number,
            null
          );
        }
      }

      return {
        message: this.i18n.getMessage("res.folderCreation", "en"),
        data: plainToInstance(CreateClaimResponseDto, claimFolder),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  private async processFolderTree(
    children: any[],
    currentPath: string,
    parentFolderId: number | null,
    level: number,
    claimNumber: string,
    subClaimNumber: string | null,
    folderParentId: string | null
  ): Promise<void> {
    const folderPromises = children.map(async (child) => {
      if (child.name === "Claimant") {
        return;
      }

      const newFolderPath = path.join(
        currentPath,
        child.name.toLowerCase().replace(/ /g, "_")
      );

      const masterFolder = this.masterFolderRepository.create({
        folderName: child.name,
        parentFolderId,
        folderPath: newFolderPath,
        folderLevel: level,
        claimNumber,
        subClaimNumber,
        dateCreated: new Date(),
        dateModified: new Date(),
      });

      const savedFolder = await this.masterFolderRepository.save(masterFolder);

      const folderInfo = this.folderInfoRepository.create({
        folderName: child.name,
        folderType: child.name,
        parentId: folderParentId || null,
        claimNumber,
        folderPath: newFolderPath,
        dateCreated: new Date(),
        dateModified: new Date(),
      });

      await this.folderInfoRepository.save(folderInfo);

      fs.mkdirSync(path.join(this.basePath, newFolderPath), {
        recursive: true,
      });

      if (child.children && child.children.length > 0) {
        await this.processFolderTree(
          child.children,
          newFolderPath,
          savedFolder.id,
          level + 1,
          claimNumber,
          subClaimNumber,
          null
        );
      }
    });

    await Promise.all(folderPromises);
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

    if (childFolders.length > 0) {
      for (const childFolder of childFolders) {
        const childTree = await this.buildFolderTree(childFolder);
        folderNode.children.push(childTree);
      }
    } else {
      // Use a placeholder if there are no children
      folderNode.children = [{}];
    }

    return folderNode;
  }

  async getLatestClaimNumbers(
    level: number = 2,
    displayFiles: boolean = true
  ): Promise<any[]> {
    try {
      const tempFolder = await this.folderInfoRepository.findOne({
        where: { claimNumber: "temp", folderName: "temp" },
        select: ["folderId", "folderName", "claimNumber", "parentId"],
        relations: displayFiles ? ["files"] : [],
      });

      if (!tempFolder) {
        throw new NotFoundException("Temp folder not found");
      }

      const latestClaimNumbers = await this.folderInfoRepository.find({
        where: { folderType: "Claim" },
        order: { dateCreated: "DESC" },
        take: 10,
        select: ["folderId", "folderName", "claimNumber", "parentId"],
      });

      const result: any[] = [];
      const tempFolderNode = await this.generateFolderTreeStructure(
        tempFolder,
        true,
        level
      );

      result.push(tempFolderNode);

      for (const claim of latestClaimNumbers) {
        const claimFolder = await this.folderInfoRepository.findOne({
          where: { folderId: claim.folderId },
          relations: displayFiles ? ["files"] : [],
        });

        if (!claimFolder) {
          console.warn(`Claim folder not found for ID: ${claim.folderId}`);
          continue;
        }

        const claimFolderTree = await this.generateFolderTreeStructure(
          claimFolder,
          true, // Pass `true` to include files for claim folders
          level
        );

        result.push(claimFolderTree);
      }

// console.log("result",result)

      return result;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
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
    sub_claim_number: string,
    claim_number: string,
    parent_id: string,
    sub_folder_type: string,
    custom_data: string
  ): Promise<any> {
    try {
      const parentFolder = await this.folderInfoRepository.findOne({
        where: {
          claimNumber: claim_number,
          folderType: "Claim",
        },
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
      const folderId = uuidv4();
      const folderPath = path.join(
        parentFolder.folderPath,
        `${new_folder_name}`
      );
      const folder = this.folderInfoRepository.create({
        folderId,
        folderName: claim_number,
        folderType: "Claim",
        claimNumber: claim_number,
        subClaimNumber: sub_claim_number,
        folderPath: folderPath,
        dateCreated: new Date(),
        dateModified: new Date(),
      });

      const claimFolder = await this.folderInfoRepository.save(folder);
      fs.mkdirSync(folderPath, { recursive: true });
      return claimFolder;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  // async createSubFolderTree(
  //   version: string,
  //   claim_number: string,
  //   parent_id: string,
  //   sub_folder_type: string,
  //   custom_data: string
  // ): Promise<void> {
  //   const folderTreeData = await this.folderStructureInfoRepository.findOne({
  //     where: { version },
  //   });
  //   if (!folderTreeData) {
  //     throw new NotFoundException(`No tree with ${version} exists`);
  //   }

  //   const parentFolder = await this.folderInfoRepository.findOne({
  //     where: { folderId: parent_id },
  //   });
  //   if (!parentFolder) {
  //     throw new NotFoundException(
  //       `Parent folder with ID ${parent_id} not found`
  //     );
  //   }

  //   const new_folder_name = `${sub_folder_type} - ${custom_data}`;

  //   const existingSubFolder = await this.folderInfoRepository.findOne({
  //     where: { folderName: new_folder_name },
  //   });
  //   if (existingSubFolder) {
  //     throw new ConflictException(
  //       `Subfolder with name ${new_folder_name} already exists`
  //     );
  //   }
  //   console.log(
  //     "Folder Tree Data: ",
  //     JSON.stringify(folderTreeData.folderTreeData)
  //   );
  //   const subFolderStructure =
  //     await this.checkIfFolderTypeExistsInFolderTreeStructure(
  //       folderTreeData,
  //       sub_folder_type
  //     );
  //   // const subFolderStructure = folderTreeData.folderTreeData[sub_folder_type];
  //   console.log("subFolderStructure: ", subFolderStructure);
  //   if (!subFolderStructure) {
  //     throw new NotFoundException(
  //       `Sub folder type ${sub_folder_type} not found in the folder tree data`
  //     );
  //   }

  //   const folderDto = {
  //     folderName: new_folder_name,
  //     folderType: sub_folder_type,
  //     parentId: parent_id,
  //     claimNumber: parentFolder.claimNumber,
  //   };

  //   const createdFolder = await this.createFolder(folderDto);

  //   await this.createSubFolders(
  //     subFolderStructure,
  //     createdFolder.folderId,
  //     parentFolder.claimNumber
  //   );

  //   // return {  };
  // }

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

  // async syncFolderStructure(
  //   folderTreeData: any, // Folder structure data from client
  //   version: string // Version passed from client
  // ): Promise<string> {
  //   try {
  //     const processFolder = async (
  //       relativePath: string,
  //       tree: any
  //     ): Promise<void> => {
  //       for (const [folderName, subFolders] of Object.entries(tree)) {
  //         const currentPath = path.join(relativePath, folderName);

  //         // Check if the folder already exists in the database for the given version
  //         const existingFolder =
  //           await this.folderStructureInfoRepository.findOne({
  //             where: { path: currentPath, version },
  //           });

  //         if (!existingFolder) {
  //           // Create a new folder entry if not already present
  //           const folder = this.folderStructureInfoRepository.create({
  //             path: currentPath,
  //             folderName,
  //             version,
  //             status: "active", // Set the folder status to active
  //           });
  //           await this.folderStructureInfoRepository.save(folder);
  //           // console.log(`Stored folder: ${currentPath}`);
  //         }

  //         // Recursively process any subfolders
  //         if (typeof subFolders === "object" && subFolders !== null) {
  //           await processFolder(currentPath, subFolders);
  //         }
  //       }
  //     };

  //     // Start processing the folder tree data from root path
  //     await processFolder("", folderTreeData);

  //     console.log("Folder structure synced successfully!");
  //     return "Folder structure synced successfully"; // Return success message
  //   } catch (error) {
  //     console.error("Error syncing folder structure:", error.message);
  //     throw new InternalServerErrorException("Failed to sync folder structure");
  //   }
  // }

  async getTreeLevelData(
    folderId: string,
    file: boolean,
    level: number
  ): Promise<any> {
    const rootFolder = await this.folderInfoRepository.findOne({
      where: { folderId },
      relations: file ? ["files"] : [],
    });

    if (!rootFolder) {
      throw new NotFoundException(`No folder found with ID ${folderId}`);
    }

    const folderTree = await this.generateFolderTreeStructure(
      rootFolder,
      file,
      level
    );

    return folderTree;
  }

  async getClaimdata(
    claim_number: string,
    file: boolean,
    level: number
  ): Promise<any[]> {
    const matchingFolders = await this.folderInfoRepository.find({
      where: { folderName: Like(`%${claim_number}%`) },
      relations: file ? ["files"] : [],
    });
  
    if (!matchingFolders.length) {
      return []
    }
  
    // Process each folder to generate tree structure
    const folderTrees = await Promise.all(
      matchingFolders.map((folder) =>
        this.generateFolderTreeStructure(folder, file, level)
      )
    );
    console.log("folderTrees ----->", folderTrees)
    return folderTrees;
  }

  private async generateFolderTreeStructure(
    folder: FolderInfoEntity,
    file: boolean,
    level: number,
    currentLevel = 0
  ): Promise<any> {
    const childFolders = await this.folderInfoRepository.find({
      where: { parentId: folder.folderId },
      relations: file ? ["files"] : [],
    });

    const fileCount = file ? folder?.files?.length : 0;
    const folderNode = {
      id: folder.folderId,
      name: folder.folderName,
      parentId: folder.parentId,
      files: file
        ? folder?.files?.map((f) => ({
            id: f.file_id,
            name: f.file_name,
            type: f.doc_type,
            size: f.file_size,
            claim_no: f.claim_number,
            path: f.file_path,
            temp_id:f.temp_id
          }))
        : [],
      totalChildrenCount: childFolders.length + fileCount,
      children: childFolders.length == 0 ? [] : [],
    };
   
   

    if (currentLevel < level) {
      for (const childFolder of childFolders) {
        console.log(`Recursing into child folder: ${childFolder.folderId}`);
        const childNode = await this.generateFolderTreeStructure(
          childFolder,
          file,
          level,
          currentLevel + 1
        );
        folderNode.children.push(childNode);
      }
    }

    return folderNode;
  }

  async editFolderStructure(
    id: number,
    updateDTO: updateFolderStructureInfoDTO
  ) {
    try {
      const folderStructure = await this.folderStructureInfoRepository.findOne({
        where: { id },
      });
      if (!folderStructure) {
        throw new HttpException(
          this.i18n.getMessage("res.FolderNotFound", "en"),
          HttpStatus.NOT_FOUND
        );
      }
      (folderStructure.rootFolderName = updateDTO.rootFolderName),
        (folderStructure.department = updateDTO.department),
        (folderStructure.version = updateDTO.version),
        (folderStructure.folderTreeData = JSON.stringify(
          updateDTO.folderTreeData
        ));
      folderStructure.status = updateDTO.status;
      await this.folderStructureInfoRepository.save(folderStructure);
      return {
        message: this.i18n.getMessage("res.folderEdited", "en"),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      console.log(error.message);
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async editFolderStructureStatus(version: string): Promise<void> {

    const folderStructure = await this.folderStructureInfoRepository.findOne({
      where: { version },
    });

    if (!folderStructure) {
      throw new HttpException(
        `Folder with version ${version} not found`,
        HttpStatus.NOT_FOUND
      );
    }

    if(folderStructure.status){
      throw new Error('Cannot deactivate version directly. Please activate another version in same department to automatically deactivate current one.')
    }

    if (!folderStructure.status) {
      if (!folderStructure.status) {

        await this.folderStructureInfoRepository.update(
          { status: true, department: folderStructure.department }, // Condition
          { status: false } // Update
        );
      }
    }

    folderStructure.status = !folderStructure.status;
    await this.folderStructureInfoRepository.save(folderStructure);

  }

  async deleteFolderStructure(id: number) {
    try {
      const structure = await this.folderStructureInfoRepository.findOne({
        where: { id: id },
      });
      if (!structure) {
        throw new HttpException(
          this.i18n.getMessage("res.FolderNotFound", "en"),
          HttpStatus.NOT_FOUND
        );
      }

      if(structure.status === true){
        throw new Error('Cannot delete active version')
      }

      await this.folderStructureInfoRepository.delete({ id });
      return {
        message: this.i18n.getMessage("res.structureDeleted", "en"),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

 async getFolderByName(rootFolderName:string):Promise<FolderStructureDataByName> {
    try{
      const folderTreeData = await this.folderStructureInfoRepository.findOne({
        where: { rootFolderName, status:true },
      });
      if (!folderTreeData) {
        throw new NotFoundException(`No data with ${rootFolderName} exists`);
      }
      const transformedData = plainToInstance(FolderStructureDataByName, folderTreeData, {
        excludeExtraneousValues: true,
      });
     return transformedData
    }
    catch(error){
       throw new HttpException(error.message,HttpStatus.BAD_REQUEST)
    }
  }

  async getFolderName(status:boolean){
    try{
     const folderNamee=await this.folderStructureInfoRepository.find({where:{status:true}})
     if(!folderNamee){
      throw new NotFoundException("Folder Name not Found with active status")
     }
     const transformedData = plainToInstance(FolderName, folderNamee, {
      excludeExtraneousValues: true,
    });
   
   return {
    message: this.i18n.getMessage("res.StructureNameFetched", "en"),
    transformedData,
    statusCode: HttpStatus.OK,
  };

    }
    catch(error){
      throw new HttpException(error.message,HttpStatus.BAD_REQUEST)
    }
  }


 

 
}
