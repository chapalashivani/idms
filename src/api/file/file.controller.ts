import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { ApiSecretGuard } from "src/api/auth/api-secret.guard";
import { FileService } from "./file.service";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  CreateFileNotesDto,
  CreateFileDto,
  GetFolderIdDto,
  GetFileNotesDto,
  DeleteNoteDto,
  EditNotesDto,
  DownloadFile,
} from "./dto/file.dto";
import { FileInfoEntity } from "./entity/file.entity";
import { Response } from "express";

// @UseGuards(ApiSecretGuard)
@Controller("files")
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @HttpCode(HttpStatus.OK)
  @Post("/upload")
  @UseInterceptors(FileInterceptor("file",{limits: { fileSize: 50 * 1024 * 1024 }}
  ))
  async uploadFile(
    @Body() createFileDto: CreateFileDto,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    try {
      if (!file) {
        throw new HttpException("File not uploaded", HttpStatus.BAD_REQUEST);
      }

      const savedFile: FileInfoEntity = await this.fileService.uploadFile(
        createFileDto,
        file.buffer
      );

      return { statusCode: 200, message: "File uploaded successfully" };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Get("get")
  async getFileById(@Query("id") fileId: number): Promise<FileInfoEntity> {
    return await this.fileService.findFileById(fileId);
  }

  @Delete("delete")
  async deleteFile(@Query("id") fileId: number): Promise<void> {
    await this.fileService.deleteFile(fileId);
  }

  @HttpCode(HttpStatus.OK)
  @Get("/get_folder_id_for_claim")
  async getFolderIdForClaim(
    @Req() request: any,
    @Query() claimNumberAndFileType: GetFolderIdDto
  ): Promise<any> {
    try {
      const { claimNumber, fileType } = claimNumberAndFileType;

      const folderId = await this.fileService.findFolderIdByClaimAndFileType(
        claimNumber,
        fileType
      );

      return { status: 200, data: folderId };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor("file", {}))
  @Post("/upload_to_sourcedir")
  async uploadToSourceDir(
    @Req() request: any,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    try {
      const filePath = await this.fileService.uploadToSourceDir(file);

      return { statusCode: 200, data: filePath };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Post("/create_note")
  async addNote(
    @Req() request: any,
    @Body() createNotesDto: CreateFileNotesDto
  ): Promise<any> {
    try {
      const { fileId, title, description, updatedBy } = createNotesDto;
      // parentType

      const result = await this.fileService.addNote(
        fileId,
        title,
        description,
        updatedBy
      );

      return {
        status: 200,
        message: "Notes added successfully",
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @HttpCode(HttpStatus.OK)
  @Get("/get_notes")
  async getFileNotes(
    @Req() request: any,
    @Query() getFileNotesParams: GetFileNotesDto
  ): Promise<any> {
    try {
      const { fileId } = getFileNotesParams;

      const result = await this.fileService.getFileNotes(fileId);

      return {
        status: 200,
        data: result,
      };
    } catch (error) {}
  }

  @HttpCode(HttpStatus.OK)
  @Post("/edit_note")
  async editNote(
    @Req() request: any,
    @Query() editNotesDto: EditNotesDto
  ): Promise<any> {
    try {
      const { note_id, title, description, updatedBy } = editNotesDto;

      await this.fileService.editNote(note_id, title, description, updatedBy);

      return {
        status: 200,
        message: "Note edited successfully",
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new HttpException(`Note not found`, HttpStatus.NOT_FOUND);
      }
    }
  }

  @HttpCode(HttpStatus.OK)
  @Delete("/delete_note")
  async deleteFileNotes(
    @Req() request: any,
    @Query() deleteNoteDto: DeleteNoteDto
  ): Promise<any> {
    try {
      const { noteId } = deleteNoteDto;

      await this.fileService.deleteFileNotes(noteId);

      return { status: 200, message: "Note deleted successfully" };
    } catch (error) {
      if (error instanceof NotFoundException) {
        error.message, HttpStatus.NOT_FOUND;
      }

      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // @Post("download")
  // async downoladMutipuleFile(
  //   @Body() downloadFile: DownloadFile & { fileName: string },
  //   @Res() res: Response
  // ): Promise<any> {
  //   try {
  //     console.log("Payload received in backend:", downloadFile);
  //     const mergedPdf = await this.fileService.mergePdf(downloadFile);
  //     res.setHeader("Content-Type", "application/pdf");
  //     res.setHeader("Content-Disposition",`attachment; filename="${downloadFile.fileName}"`); //
  //     res.send(mergedPdf);
  //   } catch (error) {
  //     res
  //       .status(500)
  //       .json({ message: "Error merging PDFs", error: error.message });
  //   }
  // }

  @Post("download")
  async downloadMultipleFile(
    @Body() downloadFile: DownloadFile & { fileName: string },
    @Res() res: Response
  ): Promise<any> {
    try {
      console.log("Payload received in backend:", downloadFile);
  
      // Pass the array of temp IDs to the service method
      const responseFile = await this.fileService.createZip(downloadFile.temp_id);
  
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${downloadFile.fileName || "files.zip"}"`
      );
  
      res.send(responseFile); // Send the ZIP file
    } catch (error) {
      console.error("Error creating ZIP:", error);
      res.status(500).json({ message: "Error creating ZIP", error: error.message });
    }
  }
  

  @Post("dynamic_file")
  @UseInterceptors(FileInterceptor("file"))
  async dynamicFileCreation(
    @Body() body: any,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    if (!file) {
      throw new HttpException("File not uploaded", HttpStatus.BAD_REQUEST);
    }
    return await this.fileService.buildDynamicFolderPathAndCreate(
      body,
      file.buffer
    );
  }
}
