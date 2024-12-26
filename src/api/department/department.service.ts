import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Department } from "src/common/entities/department.entity";
import { Account } from "src/common/entities/account.entity";
import {
  DepartmentCreationDTO,
  DepartmentUpdateDTO,
} from "./dto/department.dto";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import {
  DepartmentCreationResponseDto,
  UserResponseDto,
} from "./types/departmentResponse.type";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/pagination.response";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";

@Injectable()
export class DepartmentService {
  constructor(
    private readonly departmentDbService: DepartmentDbService,
    private readonly accountDbService: AccountDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService
  ) {}

  async createDepartment(
    departmentCreateDto: DepartmentCreationDTO
  ): Promise<any> {
    try {
      const createdByUser = await this.accountDbService.findOne({
        where: { id: 1 },
      });

      const createDepartment = await this.departmentDbService.create(new Department().bind({
        ...departmentCreateDto,
        createdBy: createdByUser,
        accounts: departmentCreateDto?.userIds.map((d) => {
          return new Account().bind({ id: d});
        }),
      }));

      const action = `A new department ${createDepartment.department_name} created by ${createdByUser.account_name}`;
      this.eventEmitter.emit("event.data.audit", {
        action: action,
        account: createdByUser,
      });

      return {
        message: this.i18n.getMessage("res.teamCreation", "en"),
        data: plainToInstance(DepartmentCreationResponseDto, createDepartment),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  // private async updateDepartmentUsers(
  //   department: Department,
  //   userIds: number[]
  // ) {
  //   const users = await this.accountRepository.findByIds(userIds);
  //   department.accounts = users;
  //   await this.departmentRepository.save(department);
  // }

  // async findDepartmentById(department_id: number): Promise<Department> {
  //   const department = await this.departmentRepository.findOne({
  //     where: { id: department_id },
  //     relations: ["accounts", "createdBy"],
  //   });
  //   if (!department) {
  //     throw new NotFoundException(
  //       this.i18n.getMessage("res.departmentNotFound", "en")
  //     );
  //   }
  //   return department;
  // }

  // async getDepartment(department_id: number): Promise<any> {
  //   const department = await this.findDepartmentById(department_id);
  //   return {
  //     message: this.i18n.getMessage("res.teamUpdate", "en"),
  //     data: plainToInstance(DepartmentCreationResponseDto, department),
  //     statusCode: HttpStatus.OK,
  //   };
  // }

  // async editUserTeam(
  //   departmentUpdateDTO: DepartmentUpdateDTO,
  //   department_id: number
  // ): Promise<any> {
  //   try {
  //     const existingDepartment = await this.findDepartmentById(department_id);
  //     if (!existingDepartment) {
  //       throw new HttpException(
  //         this.i18n.getMessage("res.departmentNotFound"),
  //         HttpStatus.NOT_FOUND
  //       );
  //     }

  //     Object.assign(existingDepartment, {
  //       department_name:
  //         departmentUpdateDTO.department_name ??
  //         existingDepartment.department_name,
  //       department_description:
  //         departmentUpdateDTO.department_description ??
  //         existingDepartment.department_description,
  //       code: departmentUpdateDTO.code ?? existingDepartment.code,
  //     });

  //     if (departmentUpdateDTO.userIds) {
  //       await this.updateDepartmentUsers(
  //         existingDepartment,
  //         departmentUpdateDTO.userIds
  //       );
  //     }

  //     const updatedByUser = await this.accountRepository.findOneOrFail({
  //       where: { id: 1 },
  //     });
  //     existingDepartment.updatedBy = updatedByUser;

  //     const updatedDepartment =
  //       await this.departmentRepository.save(existingDepartment);

  //     const responseData = {
  //       ...updatedDepartment,
  //       createdBy: updatedDepartment.createdBy,
  //       users: updatedDepartment.accounts.map((account) =>
  //         plainToInstance(UserResponseDto, account)
  //       ),
  //     };

  //     return {
  //       message: this.i18n.getMessage("res.teamUpdate", "en"),
  //       data: plainToInstance(DepartmentCreationResponseDto, responseData),
  //       statusCode: HttpStatus.OK,
  //     };
  //   } catch (error) {
  //     throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
  //   }
  // }

  async listTeams(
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
      relations: ["accounts", "createdBy"],
      withDeleted: false,
    };

    const [data, total] =
      await this.departmentDbService.findAndCount(queryOptions);

    const transformedData = plainToInstance(
      DepartmentCreationResponseDto,
      data,
      {
        excludeExtraneousValues: true,
      }
    );
    const send_data = { data: transformedData, total, pagination };
    return PaginationResponse(send_data);
  }
}
