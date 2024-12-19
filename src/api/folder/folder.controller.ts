import {
  Get,
  Req,
  Body,
  Query,
  Controller,
  HttpException,
  HttpStatus,
  Post,
  UseGuards,
  Param,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
  Delete,
  HttpCode,
  Res,
  Patch,
  BadRequestException,
} from "@nestjs/common";
import { ApiSecretGuard } from "src/api/auth/api-secret.guard";
import { FolderService } from "./folder.service";
import {
  CreateFolderDto,
  FolderStructureInfoDTO,
  SearchClaimDto,
  CreateFolderNotesDto,
  GetNotesDto,
  GetBasicInformationDto,
  EditNotesDto,
  CreateSubFolderTreeDto,
  GetSubFolderTreeDto,
  RenameFolderDto,
  CreateSubClaimFolderDto,
  updateFolderStructureInfoDTO,
} from "./dto/folder.dto";
import { FolderStructureInfoEntity } from "./entity/folder.entity";
import { JwtAuthGuard } from "src/api/auth/jwt-auth.guard";
import { DeleteNoteDto } from "src/api/file/dto/file.dto";
import { PermissionsGuard } from "../auth/permissions.guard";
import { Permissions } from "../auth/permissions.decorator";
import { Response } from "express";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { CreateClaimDto } from "./dto/claimCreation.dto";

// @UseGuards(ApiSecretGuard, JwtAuthGuard)
@Controller("folder")
export class FolderController {
  constructor(private readonly folderService: FolderService) {}

  // settings/Structure Info
  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  @Post("/settings/createStructureInfo")
  async createFolderTreeStructureInfo(
    @Req() request: any,
    @Body() folderStructureInfo: FolderStructureInfoDTO
  ): Promise<any> {
    try {
      const user = request.user;

      // if (user.group !== 'admin') {
      //     throw new UnauthorizedException('Access denied: only admins can access this resource');
      // }

      const { folderTreeData, version, department, rootFolderName } =
        folderStructureInfo;

      await this.folderService.createFolderStructureInfo(
        folderTreeData,
        version,
        department,
        rootFolderName
      );

      return {
        status: 200,
        message: `Structure Info created successfully with version ${version}`,
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw new HttpException(
          `Version ${folderStructureInfo.version} already exists. Please use a unique version`,
          HttpStatus.CONFLICT
        );
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard, PermissionsGuard)
  // @Permissions("deparmtent:view")
  // @Get("/settings/getAllStructureInfo")
  // async getAllFolderTreeStructureInfo(@Req() request: any): Promise<any> {
  //   try {
  //     const user = request.user;

  //     const data = await this.folderService.getFolderStructureDetails();

  //     return { status: 200, data: data };
  //   } catch (error) {
  //     throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  @Permissions("account:view")
  @Post("settings/list")
  async listAccounts(
    @Query() paginationDto: PaginationDto,
    @Body() searchInputDto: SearchInputDto
  ) {
    return this.folderService.listFolderStructure(
      paginationDto,
      searchInputDto
    );
  }

  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  @Get("/settings/getStructureInfo")
  async getStructureInfo(
    @Req() request: any,
    @Query("id") id: number
  ): Promise<any> {
    try {
      //const user = request.user;

      // if (user.group !== "admin") {
      //   throw new UnauthorizedException(
      //     "Access denied: only admins can access this resource"
      //   );
      // }

      const data = await this.folderService.getFolderById(id);

      return { status: 200, data: data };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(
          `No data with ${id} exists`,
          HttpStatus.NOT_FOUND
        );
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
   @Get("/settings/getStructureInfo/rootFolder")
   async getStructureInfoByName(
     @Req() request: any,
     @Query("rootFolderName") rootFolderName: string
   ): Promise<any> {
       return await this.folderService.getFolderByName(rootFolderName);
   }


   @HttpCode(HttpStatus.OK)
    @Get("/settings/getStructureInfo/status")
    async FolderName(
      @Req() request: any,
      @Query("status") status: boolean
    ): Promise<any> {
        return await this.folderService.getFolderName(status);
    }

  // @HttpCode(HttpStatus.OK)
  // @Patch('/settings/update/:id')
  // async update(@Body() updateDto:updateFolderStructureInfoDTO,@Param("id") id:number, @Req() request: any):Promise<any>{
  //   const folderStructure= await this.folderService.editFolderStructure(id,updateDto)
  //   return folderStructure
  
  @Patch("/settings/update/:id")
  async update(
    @Body() updateDto: updateFolderStructureInfoDTO,
    @Param("id") id: number,
    @Req() request: any
  ): Promise<any> {
    const folderStructure = await this.folderService.editFolderStructure(
      id,
      updateDto
    );
    return folderStructure;
  }

  @HttpCode(HttpStatus.OK)
  @Patch("/settings/edit_structure_status")
  async edit_structure_status(@Query("version") version: string): Promise<any> {
    try {
      if (!version) {
        throw new HttpException("Version is required", HttpStatus.BAD_REQUEST);
      }

      await this.folderService.editFolderStructureStatus(version);

      return {
        status: 200,
        data: "Status updated successfully",
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      }

      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Delete("/settings/deleteStructure/:id")
  async Delete(@Param("id") id: number, @Req() request: any): Promise<any> {
    const folderStructure = await this.folderService.deleteFolderStructure(id);
    return folderStructure;
  }

  @HttpCode(HttpStatus.OK)
  @Post("/create")
  async createFolder(@Body() createFolderDto: CreateFolderDto): Promise<any> {
    try {
      const folder = await this.folderService.createFolder(createFolderDto);

      return {
        status: 200,
        message: "Folder created successfully",
      };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw new HttpException(error.message, HttpStatus.CONFLICT);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @Delete("/delete")
  async deleteFolder(@Req() request: any, @Query("folderId") folderId: string) {
    try {
      const user = request.user;

      if (user.group !== "admin") {
        throw new UnauthorizedException(
          "Access denied: only admins can access this resource"
        );
      }

      const message = await this.folderService.deleteFolder(folderId);

      return { status: 200, message: message };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // @HttpCode(HttpStatus.OK)
  // @UseGuards(JwtAuthGuard)
  @Post("/createClaimFolderTree")
  async createClaimFolder(
    @Body() createClaimDto: CreateClaimDto
  ): Promise<any> {
    return await this.folderService.createClaimFolder(createClaimDto);
  }

  // @HttpCode(HttpStatus.OK)
  // @Get("/claimTree")
  // async getClaimTreeStructure(
  //   @Query("claimNumber") claimNumber: string
  // ): Promise<any> {
  //   try {
  //     if (!claimNumber) {
  //       throw new NotFoundException("Claim number is required");
  //     }

  //     const treeStructure =
  //       await this.folderService.getClaimTreeStructure(claimNumber);

  //     return { status: 200, data: treeStructure };
  //   } catch (error) {
  //     throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
  //   }
  // }

  @HttpCode(HttpStatus.OK)
  @Post("/get_tree_level_data")
  async getTreeLevelData(
    @Body() body: { folderId: string; file: boolean; level: number }
  ) {
    try {
      const { folderId, file, level } = body;

      if (!folderId) {
        throw new Error("folderId is required");
      }

      const treeStructure = await this.folderService.getTreeLevelData(
        folderId,
        file,
        level
      );

      return { status: 200, data: treeStructure };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post("/get_claim_data")
  async getClaimData(@Body() body: { claim_number: string }) {
    try {
      // const { folderId, file, level } = body;
      const treeStructure = await this.folderService.getClaimdata(
        body.claim_number,
        true,
        1
      );

      return { status: 200, data: treeStructure };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Get("/latestClaims")
  async getLatestClaimNumbers(): Promise<any> {
    try {
      const latestClaimNumbers: string[] =
        await this.folderService.getLatestClaimNumbers();

      return { status: 200, data: latestClaimNumbers };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // @HttpCode(HttpStatus.OK)
  @Get("/searchClaim")
  async getSingleClaim(
    @Req() request: any,
    @Query() searchClaimDto: SearchClaimDto
  ): Promise<any> {
    try {
      const { claimNumber } = searchClaimDto;

      const fetchedClaim =
        await this.folderService.searchClaimNumber(claimNumber);

      return { status: 200, data: fetchedClaim };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post("/create_note")
  async addNote(
    @Req() request: any,
    @Body() createNotesDto: CreateFolderNotesDto
  ): Promise<any> {
    try {
      const { folderId, title, description, updatedBy } = createNotesDto;
      // parentType

      const result = await this.folderService.addNote(
        folderId,
        title,
        description,
        updatedBy
      );

      return {
        statusCode: 200,
        message: "Note added successfully",
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post("/edit_note")
  async editNote(
    @Req() request: any,
    @Body() editNotesDto: EditNotesDto
  ): Promise<any> {
    try {
      const { note_id } = editNotesDto;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException("Note not found", HttpStatus.NOT_FOUND);
      }

      throw new HttpException(
        "Note not found",
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @HttpCode(HttpStatus.OK)
  @Get("/get_notes")
  async getFolderNotes(
    @Req() request: any,
    @Query() getFolderNotesParams: GetNotesDto
  ): Promise<any> {
    try {
      const { folderId } = getFolderNotesParams;

      const result = await this.folderService.getFolderNotes(folderId);

      return {
        status: 200,
        data: result,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Delete("/delete_note")
  async deleteFolderNote(
    @Req() request: any,
    @Query() deleteFolderNoteDto: DeleteNoteDto
  ): Promise<any> {
    try {
      const { noteId } = deleteFolderNoteDto;

      await this.folderService.deleteFolderNote(noteId);

      return { status: 200, message: "Note deleted successfully" };
    } catch (error) {
      if (error instanceof NotFoundException)
        throw new HttpException(
          error.message,
          HttpStatus.INTERNAL_SERVER_ERROR
        );
    }
  }

  @HttpCode(HttpStatus.OK)
  @Get("/basic_information")
  async getBasicInformation(
    @Req() request: any,
    @Query() basicInformation: GetBasicInformationDto
  ): Promise<any> {
    try {
      const { claimNumber } = basicInformation;

      const data = await this.folderService.getBasicInformation(claimNumber);

      return {
        status: 200,
        data: data,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Get("/get_sub_folder_tree")
  async getSubFolderTreeStructure(
    @Req() request: any,
    @Query() getSubFolderTreeDto: GetSubFolderTreeDto
  ): Promise<any> {
    try {
      const { claim_number, sub_folder_type } = getSubFolderTreeDto;

      const subFolderTree = await this.folderService.getSubFolderTreeStructure(
        claim_number,
        sub_folder_type
      );

      return {
        statusCode: 200,
        data: subFolderTree,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post("/rename_folder")
  async renameFolder(
    @Req() request: any,
    @Body() renameFolderDto: RenameFolderDto
  ): Promise<any> {
    try {
      const { folder_id, folder_new_name } = renameFolderDto;

      await this.folderService.renameFolder(folder_id, folder_new_name);

      return {
        statusCode: HttpStatus.OK,
        data: `Folder renamed to ${folder_new_name}`,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post("/create_subfolder_tree")
  async createSubFolderTree(
    @Req() request: any,
    @Body() createSubFolderTreeDto: CreateSubFolderTreeDto
  ): Promise<any> {
    try {
      const {
        sub_claim_number,
        claim_number,
        parent_id,
        sub_folder_type,
        custom_data,
      } = createSubFolderTreeDto;

      await this.folderService.createSubFolderTree(
        sub_claim_number,
        claim_number,
        parent_id,
        sub_folder_type,
        custom_data
      );

      return {
        statusCode: 200,
        message: "Folder tree created successfully",
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post("/sub_claim_folder")
  async createSubClaimFolder(
    @Body() createSubClaimFolderDto: CreateSubClaimFolderDto
  ): Promise<any> {
    return await this.folderService.createSubClaimFolder(
      createSubClaimFolderDto
    );
  }

  @Post("/download_zip")
  async downloadZip(@Body() body: any, @Res() res: Response): Promise<any> {
    try {
      await this.folderService.zipFolderAndSendResponse(body.folderIds, res);
    } catch (error) {
      console.error("Error creating or downloading ZIP file:", error);
      res.status(500).json({
        message: "Error creating or downloading ZIP file",
        error: error.message,
      });
    }
  }

  // @HttpCode(HttpStatus.OK)
  // @Post('/create_subfolder_tree')
  // async createSubfolderTree( @Req() request: any, @Body() body: CreateSubFolderTreeDto ): Promise<void>{

  //     try{

  //         const { claim_number, sub_folder_type, custom_data  } = body;

  //         // await this.folderService.createSubFolderTree( claim_number, sub_folder_type, custom_data );

  //         if( custom_data ){
  //             const rootFolder = await this.folderService.getClaimTreeStructure(claim_number);
  //             await this.folderService.createSubFolderTree(
  //                 rootFolder,
  //                 rootFolder.folderId,
  //                 claim_number,
  //                 custom_data
  //             )
  //         }

  //     }catch(error){

  //     }
  // }
}
