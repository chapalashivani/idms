import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { GroupResponseDto } from "./types/groupResponse.type";
import { FilterMapper } from "src/utility/filter.mapper";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { GroupCreateDTO, GroupEditDTO } from "./dto/groups.dto";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { PermissionDbService } from "src/common/db-services/permission.db-service";
import { Permission } from "src/common/entities/permission.entity";
import { GroupDbService } from "src/common/db-services/group.db-service";
import { Groups } from "src/common/entities/group.entity";
import { In, Not } from "typeorm";
import { Account } from "src/common/entities/account.entity";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { Role } from "src/common/entities/role.entity";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { ROLES } from "src/utility/constants.utils";
@Injectable()
export class GroupsService {
  constructor(
    private readonly groupDbService: GroupDbService,
    private readonly permissionDbService: PermissionDbService,
    private readonly accountDbService: AccountDbService,
    private readonly roleDbService: RoleDbService,
    private readonly i18n: I18nIdmsService
  ) {}
  async createGroup(req,res,body: GroupCreateDTO): Promise<any> {
    try {

      // group name already exit check
      const findGroups = await this.groupDbService.findOne({where:{group_name:req?.body.group_name}})
      if (findGroups) {
        throw new CustomError({ code: 11015, source: "Group" });
      }

      // permission exits checking
      const checkingUsers = await this.accountDbService.find({where:{id: In(body?.users)}});
      if (checkingUsers.length !== body?.users?.length) {
        throw new CustomError({ code: 11002, source: "Users Ids" });
      }

      const checkingRoles = await this.roleDbService.find({where:{id: In(body?.roles)}});
      if (checkingRoles.length !== body?.roles?.length) {
        throw new CustomError({ code: 11002, source: "Roles Ids" });
      }

      let groupBind = await new Groups().bind({
        ...body,
        created_by: req?.user?.id,
        users:body?.users.map((d) => {
          return new Account().bind({ id: d });
        }),
        roles:body?.roles.map((d) => {
          return new Role().bind({ id: d });
        }),
      });
      const createGroups = await this.groupDbService.save(groupBind);
     
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"create",source:'Group'}, "en", {
            id: createGroups?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
  
  async createPermission(req,res,body: GroupCreateDTO): Promise<any> {
    try {

      let groupBind = await new Permission().bind({
        ...body,
        created_by: req?.user?.id
      });
      const createGroups = await this.permissionDbService.save(groupBind);
     
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"create",source:'Department'}, "en", {
            id: createGroups?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateGroup(req,res,body: GroupEditDTO): Promise<any> {
    try {
      const findGroups = await this.groupDbService.findOne({where:{id:req?.params.id}})
      if (!findGroups) {
        throw new CustomError({ code: 11002, source: "Group" });
      }

      // permission exits checking
      const checkingUsers = await this.accountDbService.find({where:{id: In(body?.users)}});
      if (checkingUsers.length !== body?.users?.length) {
        throw new CustomError({ code: 11002, source: "Users Ids" });
      }

      const checkingRoles = await this.roleDbService.find({where:{id: In(body?.roles)}});
      if (checkingRoles.length !== body?.roles?.length) {
        throw new CustomError({ code: 11002, source: "Roles Ids" });
      }

      let groupBind = await new Groups().bind({
        ...body,
        id:req?.params.id,
        updated_by: req?.user?.id,
        users:body?.users.map((d) => {
          return new Account().bind({ id: d });
        }),
        roles:body?.roles.map((d) => {
          return new Role().bind({ id: d });
        }),
      });
      const updateGroup = await this.groupDbService.save(groupBind);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:'Group'}, "en", {
            id: updateGroup?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getGroup(req,res): Promise<any> {
    try{
    const findGroups = await this.groupDbService.findOne({where:{id:req?.params.id},relations:['created_by','users','roles']})
    return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"retrived",source:'Group'}, "en",plainToInstance(GroupResponseDto,findGroups))
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listGroup(req,res,param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "group_name";
      if (filter_input?.created_by) {
        filter_input.created_by = {
          id: filter_input?.created_by,
        };
      }
      filter_input.group_name = Not(ROLES?.SUPER_ADMIN)
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where:filters,
        skip,
        take,
        order,
        relations: ["created_by","users","roles"],
      };
      const [data, total] =
        await this.groupDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(GroupResponseDto, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            {actions:"retrived",source:"Group"},
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
