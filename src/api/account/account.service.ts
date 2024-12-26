import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Account } from "src/common/entities/account.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import {
  AccountDetailsDTO,
  CreateAccountDto,
  EditAccountDTO,
  ForgotPasswordDto,
  SetPasswordDto,
  VerifyOtpDto,
} from "./dto/account.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { AccountResponseDto } from "./types/accountResponse.type";
import { Department } from "src/common/entities/department.entity";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/pagination.response";
// import { LdapService } from "../ldap/ldap.service";
import { generateRandomPassword } from "src/utility/RandomPassword.util";
import { MailService } from "../mail/mail.service";
import { OtpService } from "../otp/otp.service";
import { hash } from "bcrypt";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";

@Injectable()
export class AccountService {
  constructor(
    private readonly accountDbService: AccountDbService,
    private readonly roleDbService:RoleDbService,
    private readonly departmentDbService:DepartmentDbService,
    private readonly i18n: I18nIdmsService,
    // private ldapService: LdapService,
    private mailService: MailService,
    private otpService: OtpService,
  ) {}

  async addAccount(accountDetailsDTO: AccountDetailsDTO): Promise<any> {
    try {
      const role = await this.roleDbService.findOne({
        where: { id: accountDetailsDTO.roleId },
      });
      if (!role) {
        throw new NotFoundException("Role not found");
      }
      const department = await this.departmentDbService.findOne({
        where: { id: accountDetailsDTO.departmentId },
      });
      if (!department) {
        throw new NotFoundException("Department not found");
      } 
      const user_name = await this.generateUniqueUsername(
        accountDetailsDTO.account_name
      );
      const randomPassword = generateRandomPassword(8);
      const password = await hash(randomPassword, 10);
      const newAccount = this.accountDbService.create(new Account().bind({
        ...accountDetailsDTO,
        role,
        user_name,
        status: accountDetailsDTO.status ? "active" : "inactive",
        departments:department.map((d) => {
          return new Department().bind({ id: d?.id });
        })
      }));
      
      // const createdAccount = await this.accountDbService.create(newAccount);
      // await this.ldapService.createUserWithRole(
      //   createdAccount.user_name,
      //   role.role_name,
      //   role.gid_number.toString(),
      //   createdAccount.email,
      //   randomPassword
      // );
      await this.mailService.generatePassword(newAccount, randomPassword);
      return {
        message: this.i18n.getMessage("res.accountCreation", "en"),
        data: plainToInstance(AccountResponseDto, newAccount),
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
      const account = await this.accountDbService.findOne({
        where: { id: accountId },
        relations: ["role", "departments"],
      });

      if (!account) {
        throw new NotFoundException(
          this.i18n.getMessage("res.accountNotFound", "en")
        );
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

      const previousRole = account.role;

      if (editAccountDTO.roleId) {
        const role = await this.roleDbService.findOne({
          where: { id: editAccountDTO.roleId },
        });
        account.role = role;
      }
      
      if (editAccountDTO.departmentIds) {
        const departments = await this.departmentDbService.find({
          where: { id: In(editAccountDTO.departmentIds) },
        });
        account.departments = departments;
      }

      await this.accountDbService.create(account);
      return {
        message: this.i18n.getMessage("res.accountEdit", "en"),
        data: plainToInstance(AccountResponseDto, account),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async getAccount(accountId: number): Promise<any> {
    try {
      const account = await this.accountDbService.findOne({
        where: { id: accountId },
        relations: ["role", "departments"],
      });
      if (!account) {
        throw new NotFoundException(
          this.i18n.getMessage("res.accountNotFound", "en")
        );
      }
      return {
        message: this.i18n.getMessage("res.accountFound", "en"),
        data: plainToInstance(AccountResponseDto, account),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async listAccounts(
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
      relations: ["role", "departments"],
      withDeleted: false,
    };

    const [data, total] =
      await this.accountDbService.findAndCount(queryOptions);

    const transformedData = plainToInstance(AccountResponseDto, data, {
      excludeExtraneousValues: true,
    });
    const send_data = { data: transformedData, total, pagination };
    return PaginationResponse(send_data);
  }

  async forGotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<any> {
    try {
      const account = await this.accountDbService.findOne({
        where: { email: forgotPasswordDto.email },
      });
      if (!account) {
        throw new NotFoundException(
          this.i18n.getMessage("res.accountFound", "en")
        );
      }
      const otp = this.otpService.generateOtp(forgotPasswordDto.email);
      await this.mailService.sendOtp(account, otp);
      return {
        message: this.i18n.getMessage("res.otpSend", "en"),
        statusCode: HttpStatus.OK,
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async setPassword(account_id: number, setPasswordDto: SetPasswordDto) {
    try {
      const account = await this.accountDbService.findOne({
        where: { id: account_id },
      });
      if (account) {
        const saved_account = await this.accountDbService.create(account);
        return {
          message: this.i18n.getMessage("res.passwordUpdate", "en"),
          data: plainToInstance(AccountResponseDto, saved_account),
          statusCode: HttpStatus.OK,
        };
      } else {
        throw new NotFoundException(
          this.i18n.getMessage("res.accountFound", "en")
        );
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async create(data) {
    return await this.accountDbService.create(data);
  }

  async getUserByUsername(name: string) {
    return await this.accountDbService.findOne({
      where: { account_name: name },
    });
  }

  private async generateUniqueUsername(fullName: string): Promise<string> {
    const nameParts = fullName.trim().split(" ");
    const initials = nameParts
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
    const firstName = nameParts[0];

    let baseUsername = `${initials}${firstName}`;
    let uniqueUsername = baseUsername;
    let counter = 1;

    while (await this.usernameExists(uniqueUsername)) {
      uniqueUsername = `${baseUsername}${counter}`;
      counter++;
    }

    return uniqueUsername;
  }

  private async usernameExists(username: string): Promise<boolean> {
    const account = await this.accountDbService.findOne({
      where: { account_name: username },
    });
    return !!account;
  }

  async findAccountByEmail(email: string): Promise<Account> {
    return await this.accountDbService.findOne({ where: { email: email } });
  }
}
