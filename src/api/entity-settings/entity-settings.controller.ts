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
  import { CreateEntityDto, updateCreateEntityDto } from './dto/entity-settings.dto';
import { EntitySettingsService } from "./entity-settings.service";
import { SearchInputDto } from "src/utility/search.input.dto";


  @Controller("settings/entity")
  export class CreateSettings{
    constructor(private readonly entitySettings: EntitySettingsService) {}


    @HttpCode(HttpStatus.OK)
    // @UseGuards(JwtAuthGuard)
    @Post("/createEntity")
    async CreateEntity(
      @Req() request: any,
      @Body() createEntityDto: CreateEntityDto
    ): Promise<any> {
        const user = request.user;
        return await this.entitySettings.CreateEntity(createEntityDto);
    }

    @Post("/list")
    async listEntities(
      @Query() paginationDto: PaginationDto,
      @Body() searchInputDto: SearchInputDto
    ) {
      return this.entitySettings.listEntities(
        paginationDto,
        searchInputDto
      );
    }

    @Get(":id")
    async entityById(@Param("id") id:number){
      return this.entitySettings.entityBYId(id)
    }

    @Patch("/update/:id")
    async updateEntity(
      @Param("id") id: number,
      @Body() updateEntityDto: updateCreateEntityDto
    ) {
      return await this.entitySettings.updateEntity(id, updateEntityDto);
    }

    @Delete("/delete/:id")
    async deleteEntity(@Param("id") id:number){
      return await this.entitySettings.deleteEntity(id)
    }
  }
