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
    Res,Patch
  } from "@nestjs/common";
  import { ApiSecretGuard } from "src/api/auth/api-secret.guard";
  import { EntitySettingsTable } from "./entity/entity-settings.entity";
  import { JwtAuthGuard } from "src/api/auth/jwt-auth.guard";
  import { DeleteNoteDto } from "src/api/file/dto/file.dto";
  import { PermissionsGuard } from "../auth/permissions.guard";
  import { Permissions } from "../auth/permissions.decorator";
  import { Response } from "express";
  import { PaginationDto } from "src/utility/pagination.dto";
  import { CreateEntityDto } from './dto/entity-settings.dto';
import { EntitySettingsService } from "./entity-settings.service";


  @Controller("entity")
  export class CreateSettings{
    constructor(private readonly entitySettings: EntitySettingsService) {}


    @HttpCode(HttpStatus.OK)
    // @UseGuards(JwtAuthGuard)
    @Post("/settings/createEntity")
    async CreateEntity(
      @Req() request: any,
      @Body() createEntityDto: CreateEntityDto
    ): Promise<any> {
      try {
        const user = request.user;
  
        // if (user.group !== 'admin') {
        //     throw new UnauthorizedException('Access denied: only admins can access this resource');
        // }
  
        //const { location,folderName, entity_type } =CreateEntityDto;
  
        await this.entitySettings.CreateEntity(createEntityDto);
  
        return {
          status: 200,
          message: `Entity is created Sucessfully`,
        };
      } catch (error) {
        throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
