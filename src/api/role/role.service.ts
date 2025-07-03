import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { RoleResponseDto } from "./types/roleResponse.type";
import { FilterMapper } from "src/utility/filter.mapper";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { RoleCreateDTO, RoleEditDTO } from "./dto/role.dto";
import { Role } from "src/common/entities/role.entity";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { PermissionDbService } from "src/common/db-services/permission.db-service";
import { Permission } from "src/common/entities/permission.entity";
import { In, Not } from "typeorm";
import { Groups } from "src/common/entities/group.entity";
import { ROLES } from "src/utility/constants.utils";
import { AuditType } from "src/common/entities/audit.entity";
import { GroupDbService } from "src/common/db-services/group.db-service";

@Injectable()
export class RoleService {
  constructor(
    private readonly roleDbService: RoleDbService,
    private readonly permissionDbService: PermissionDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService,
    private readonly groupDbService: GroupDbService,
  ) { }
  async createRole(req, res, body: RoleCreateDTO): Promise<any> {
    try {

      // group name already exit check
      const findRoles = await this.roleDbService.findOne({ where: { role_name: req?.body.role_name } })
      if (findRoles) {
        throw new CustomError({ code: 11015, source: "Role" });
      }

      // permission exits checking
      const checkingPermissions = await this.permissionDbService.find({ where: { id: In(body?.permissions) } });
      if (checkingPermissions.length !== body?.permissions?.length) {
        throw new CustomError({ code: 11002, source: "Permissions Ids" });
      }

      let roleBind = await new Role().bind({
        ...body,
        created_by: req?.user?.id,
        permissions: body?.permissions.map((d) => {
          return new Permission().bind({ id: d });
        }),
      });
      const permissionNames = checkingPermissions.map(permission => permission.permission_name);
      const createRole = await this.roleDbService.save(roleBind);
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "role_created",
          role_name:body?.role_name
        }, "en"
      )
  
      const auditContent = {
        message: audit_message["message"],
        color_code: audit_message["color_code"],
      };
      // const action=`<b>New role created: ${body.role_name}</b>`
      this.eventEmitter.emit("event.data.audit", {
        action: auditContent.message,
        created_by: req?.user,
        audit_type: AuditType.ROLE,
        add_data: permissionNames.join(", "),
        code:auditContent.color_code
      });

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "create", source: 'Role' }, "en", {
            id: createRole?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async createPermission(req, res, body: RoleCreateDTO): Promise<any> {
    try {

      let roleBind = await new Permission().bind({
        ...body,
        created_by: req?.user?.id
      });
      const createRole = await this.permissionDbService.save(roleBind);

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "create", source: 'Department' }, "en", {
            id: createRole?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateRole(req, res, body: RoleEditDTO): Promise<any> {
    try {
      const findRole = await this.roleDbService.findOne({
        where: { id: req?.params.id },
        relations: ['permissions'],
      });
  
      if (!findRole) {
        throw new CustomError({ code: 11002, source: "Role" });
      }

      const checkingPermissions = await this.permissionDbService.find({
        where: { id: In(body?.permissions) },
      });
      if (checkingPermissions.length !== body?.permissions?.length) {
        throw new CustomError({ code: 11002, source: "Permissions Ids" });
      }

      const currentPermissions = findRole.permissions.map((permission) => permission.id);

      const permissionsAdded = body.permissions.filter((permId) => !currentPermissions.includes(permId));
      const permissionsRemoved = currentPermissions.filter((permId) => !body.permissions.includes(permId));

      let roleBind = await new Role().bind({
        ...body,
        id: req?.params.id,
        updated_by: req?.user?.id,
        permissions: body?.permissions.map((d) => {
          return new Permission().bind({ id: d });
        }),
      });
      const updateRole = await this.roleDbService.save(roleBind);

      const addData = await this.permissionDbService.find({ where: { id: In(permissionsAdded) } });
      const removedData = await this.permissionDbService.find({ where: { id: In(permissionsRemoved) } });

      const addDataString = addData.map((perm) => perm.permission_name).join(', ');
      const removedDataString = removedData.map((perm) => perm.permission_name).join(', ');
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "role_updated",
          role_name:body?.role_name
        }, "en"
      )
  
      const auditContent = {
        message: audit_message["message"],
        color_code: audit_message["color_code"],
      };
      // const action=`<b>Role updated: ${body.role_name}</b>`

      this.eventEmitter.emit("event.data.audit", {
        action: auditContent.message,
        created_by: req?.user,
        audit_type: AuditType.ROLE,
        add_data: addDataString,
        removed_data: removedDataString,
        code:auditContent.color_code
      });

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "update", source: "Role" }, "en", {
            id: updateRole?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getRole(req, res): Promise<any> {
    try {
      const findRole = await this.roleDbService.findOne({ where: { id: req?.params.id }, relations: ['created_by', 'permissions'] })
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "retrived", source: 'Role' }, "en", plainToInstance(RoleResponseDto, findRole))
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteRole(req, res): Promise<any> {
    try {
      const findRole = await this.roleDbService.findOne({ where: { id: req?.params.id }, relations: ['created_by', 'permissions'] })
      if (!findRole) {
        throw new CustomError({ code: 11002, source: "Role" });
      }

      const group = await this.groupDbService.find({ where: {roles:{id:req.params.id}}});

      if (!req.body.is_confirm && group.length > 0) {
        throw new CustomError({ code: 110025, source: "Role" });
      }

      const groupsWithRole = await this.groupDbService.find({
        where: { roles: { id: req?.params.id } },
        relations: ['roles'],
      });

      for (const group of groupsWithRole) {
        group.roles = group.roles.filter(role => role.id !== req?.params.id);
        await this.groupDbService.save(group);
      }

      const roleBind = await new Role().bind({
        id: req?.params.id,
        updated_by: req?.user?.id,
        is_deleted: true,
        is_active: false,
        deleted_by: req?.user?.id,
        deleted_at: new Date(),
        permissions: [],
      })
      await this.roleDbService.save(roleBind);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "deleted", source: 'Role' }, "en", req?.params.id)
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listRoles(req, res, param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "role_name";
      if (filter_input?.created_by) {
        filter_input.created_by = {
          id: filter_input?.created_by,
        };
      }
      filter_input.role_name = Not(ROLES?.SUPER_ADMIN)
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by"],
      };
      const [data, total] =
        await this.roleDbService.findAndCount(searchFilter);
      const transformedData = data;
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Role" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
