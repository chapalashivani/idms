import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { RoleEntity } from "./entity/role.entity";
import { Repository } from "typeorm";
import { RoleDetailsDTO, RoleEditDTO } from "./dto/role.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { RoleResponseDto } from "./types/roleResponse.type";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/pagination.response";
// import { LdapService } from "../ldap/ldap.service";
import { RolePermissionEntity } from "../permission/entity/permission.entity";

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
    private readonly i18n: I18nIdmsService,
    // private ldapService: LdapService,
    @InjectRepository(RolePermissionEntity)
    private readonly rolePermissionRepository: Repository<RolePermissionEntity>
  ) {}

  async addRole(roleCreationDto: RoleDetailsDTO): Promise<any> {
    try {
      const gidNumber = await this.generateGidNumber();
      const permissions = await this.rolePermissionRepository.findByIds(
        roleCreationDto.permissionIds
      );
      const newrole = this.roleRepository.create({
        ...roleCreationDto,
        gid_number: gidNumber,
        permissions,
      });
      const createdRole = await this.roleRepository.save(newrole);
      // await this.ldapService.createRole(
      //   createdRole.role_name,
      //   createdRole.gid_number.toString()
      // );
      return {
        message: this.i18n.getMessage("res.roleCreation"),
        data: plainToInstance(RoleResponseDto, createdRole, {
          excludeExtraneousValues: true,
        }),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async findOne(id: number): Promise<RoleEntity> {
    const role = await this.roleRepository.findOne({ where: { id: id } });
    if (!role) {
      throw new NotFoundException(
        this.i18n.getMessage("res.roleNotFound", "en")
      );
    }
    return role;
  }

  async updateRole(id: number, updateRoleDto: RoleEditDTO): Promise<any> {
    const { role_name, permissionIds } = updateRoleDto;
    try {
      const role = await this.roleRepository.findOne({
        where: { id: id },
        relations: ["permissions"],
      });
      if (!role) {
        throw new NotFoundException(
          this.i18n.getMessage("res.roleNotFound", "en")
        );
      }
      if (role_name) role.role_name = role_name;
      if (permissionIds) {
        const newPermissions =
          await this.rolePermissionRepository.findByIds(permissionIds);

        if (newPermissions.length !== permissionIds.length) {
          throw new NotFoundException(
            this.i18n.getMessage("res.permissionNotFound", "en")
          );
        }

        role.permissions = newPermissions;
      }
      const updatedRole = this.roleRepository.save(role);
      return {
        message: this.i18n.getMessage("res.roleCreation"),
        data: plainToInstance(RoleResponseDto, updatedRole, {
          excludeExtraneousValues: true,
        }),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async listRole(paginationDto: PaginationDto, searchInputDto: SearchInputDto) {
    try {
      const pagination = paginationDto.paginationMapper();
      const { skip, take } = pagination;
      const filter_input = searchInputDto?.filter;
      const filter = FilterMapper(filter_input, searchInputDto);
      const queryOptions = {
        where: filter,
        skip,
        take,
        order: paginationDto.orderMapper(),
        relations: ["permissions"],
        withDeleted: false,
      };
      const [data, total] =
        await this.roleRepository.findAndCount(queryOptions);

      const transformedData = plainToInstance(RoleResponseDto, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return PaginationResponse(send_data);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async generateGidNumber(): Promise<number> {
    try {
      const maxGidNumber = await this.roleRepository
        .createQueryBuilder("role")
        .select("MAX(role.gid_number)", "max")
        .getRawOne();

      const nextGidNumber = maxGidNumber.max ? maxGidNumber.max + 1 : 1000;

      return nextGidNumber;
    } catch (error) {
      throw new HttpException(
        this.i18n.getMessage("res.faliedGidNumber", "en"),
        HttpStatus.BAD_REQUEST
      );
    }
  }

  async getRoleWithPermissions(roleId: number): Promise<any> {
    try {
      const role = await this.roleRepository.findOne({
        where: { id: roleId },
        relations: ["permissions"],
      });
      return {
        message: this.i18n.getMessage("res.roleFound", "en"),
        data: plainToInstance(RoleResponseDto, role, {
          excludeExtraneousValues: true,
        }),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }
}
