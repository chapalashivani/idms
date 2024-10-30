import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AccountEntity } from "./entity/account.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AccountDetailsDTO, EditAccountDTO } from "./dto/account.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { AccountResponseDto } from "./types/accountResponse.type";
import { RoleEntity } from "../role/entity/role.entity";
import { DepartmentEntity } from "../department/entity/department.entity";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/pagination.response";

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
    @InjectRepository(DepartmentEntity)
    private readonly departmentRepository: Repository<DepartmentEntity>,
    private readonly i18n: I18nIdmsService
  ) {}

  async addAccount(accountDetailsDTO: AccountDetailsDTO): Promise<any> {
    try {
      const role = await this.roleRepository.findOne({
        where: { id: accountDetailsDTO.roleId },
      });
      if (!role) {
        throw new NotFoundException("Role not found");
      }
      const department = await this.departmentRepository.findOne({
        where: { id: accountDetailsDTO.departmentId },
      });
      const newAccount = this.accountRepository.create({
        ...accountDetailsDTO,
        role,
        status: accountDetailsDTO.status ? "active" : "inactive",
      });
      if (department) {
        newAccount.departments = [department];
      } else {
        throw new NotFoundException("Department not found");
      }
      const createdAccount = await this.accountRepository.save(newAccount);
      return {
        message: this.i18n.getMessage("res.accountCreation", "en"),
        data: plainToInstance(AccountResponseDto, createdAccount),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async editAccount(
    accountId: number,
    editAccountDTO: EditAccountDTO
  ): Promise<any> {
    try {
      const account = await this.accountRepository.findOne({
        where: { id: accountId },
        relations: ["role", "departments"],
      });

      if (!account) {
        throw new NotFoundException("Account not found");
      }

      if (editAccountDTO.account_name) {
        account.account_name = editAccountDTO.account_name;
      }

      if (editAccountDTO.email) {
        account.email = editAccountDTO.email;
      }

      if (editAccountDTO.status !== undefined) {
        account.status = editAccountDTO.status ? "active" : "inactive";
      }

      if (editAccountDTO.roleId) {
        const role = await this.roleRepository.findOne({
          where: { id: editAccountDTO.roleId },
        });
        account.role = role;
      }

      if (editAccountDTO.departmentIds) {
        const departments = await this.departmentRepository.findByIds(
          editAccountDTO.departmentIds
        );
        account.departments = departments;
      }

      await this.accountRepository.save(account);
      return {
        message: this.i18n.getMessage("res.accountCreation", "en"),
        data: plainToInstance(AccountResponseDto, account),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async getAccount(accountId: number): Promise<any> {
    try {
      const account = await this.accountRepository.findOneOrFail({
        where: { id: accountId },
        relations: ["role", "departments"],
      });
      if (!account) {
        throw new NotFoundException("Account not found");
      }
      return {
        message: this.i18n.getMessage("res.accountCreation", "en"),
        data: plainToInstance(AccountResponseDto, account),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

	async listAccounts(
    paginationDto: PaginationDto,
    searchInputDto: SearchInputDto,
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
      relations: ["role", "departments"],
      withDeleted: false,
    };

    const [data, total] = await this.accountRepository.findAndCount(queryOptions);

    const transformedData = plainToInstance(AccountResponseDto, data, {
      excludeExtraneousValues: true,
    });
    const send_data = { data: transformedData, total, pagination };
    return PaginationResponse(send_data);
  }
}
