import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { FilterMapper } from "src/utility/filter.mapper";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { Role } from "src/common/entities/role.entity";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { PermissionDbService } from "src/common/db-services/permission.db-service";
import { Permission } from "src/common/entities/permission.entity";
import { PermissionCreateDTO, PermissionEditDTO } from "./dto/permission.dto";
import { PermissionResponseDto } from "./types/permissionResposne.type";
import { In, IsNull, Not } from "typeorm";
import { PERMISSION_GROUP } from "src/utility/constants.utils";

@Injectable()
export class PermissionService {
  constructor(
    private readonly permissionDbService: PermissionDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService
  ) {}
  async createPermission(req,res,body: PermissionCreateDTO): Promise<any> {
    try {
      const findPermission = await this.permissionDbService.findOne({where:{permission_name:req?.body?.permission_name}})
      if (findPermission) {
        throw new CustomError({ code: 11015, source: "Permission name" });
      }
      let permissionBind = await new Permission().bind({
        ...body,
        created_by: req?.user?.id,
      });
      const createPermission = await this.permissionDbService.save(permissionBind);
     
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"create",source:'Permission'}, "en", {
            id: createPermission?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
  

  async updatePermission(req,res,body: PermissionEditDTO): Promise<any> {
    try {
      const findPermission = await this.permissionDbService.findOne({where:{id:req?.params.id}})
      if (!findPermission) {
        throw new CustomError({ code: 11002, source: "Permission" });
      }

      let permissionBind = await new Permission().bind({
        ...body,
        id:req?.params.id,
        created_by: req?.user?.id
      });
      const updatePermission = await this.permissionDbService.save(permissionBind);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:'Permission'}, "en", {
            id: updatePermission?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getPermission(req,res): Promise<any> {
    try{
    const findPermission = await this.permissionDbService.findOne({where:{id:req?.params.id},relations:['created_by']})
    return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"retrived",source:'Role'}, "en",plainToInstance(PermissionResponseDto,findPermission))
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getAllPermission(req,res): Promise<any> {
    try{
    const findPermission = await this.permissionDbService.find(
      {
        where:{
          entity_setting:IsNull()
        },
        relations:['created_by'],
      }
    )
    // console.log(findPermission.length)
    return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"retrived",source:'Role'}, "en",plainToInstance(PermissionResponseDto,findPermission))
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listPermissions(req,res,param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "role_name";
      // filter_input.permission_group = Not(In([PERMISSION_GROUP?.ADMINISTRATION,PERMISSION_GROUP?.SETTINGS]))
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where:filters,
        skip,
        take,
        order,
        relations: ["created_by"],
      };
      const [data, total] =
        await this.permissionDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(PermissionResponseDto, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            {actions:"retrived",source:"Role"},
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
