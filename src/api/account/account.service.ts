import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { AccountEntity } from "./entity/account.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import {
  AccountDetailsDTO,
  EditAccountDTO,
  ForgotPasswordDto,
  SetPasswordDto,
  VerifyOtpDto,
} from "./dto/account.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { AccountResponseDto } from "./types/accountResponse.type";
import { RoleEntity } from "../role/entity/role.entity";
import { DepartmentEntity } from "../department/entity/department.entity";
import { PaginationDto } from "src/utility/pagination.dto";
import { SearchInputDto } from "src/utility/search.input.dto";
import { FilterMapper } from "src/utility/filter.mapper";
import { PaginationResponse } from "src/utility/pagination.response";
import { LdapService } from "../ldap/ldap.service";
import { generateRandomPassword } from "src/utility/RandomPassword.util";
import { MailService } from "../mail/mail.service";
import { OtpService } from "../otp/otp.service";
import { JwtService } from "@nestjs/jwt";
import { hash } from "bcrypt";

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(AccountEntity)
    private readonly accountRepository: Repository<AccountEntity>,
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
    @InjectRepository(DepartmentEntity)
    private readonly departmentRepository: Repository<DepartmentEntity>,
    private readonly i18n: I18nIdmsService,
    private ldapService: LdapService,
    private mailService: MailService,
    private otpService: OtpService,
    private readonly jwtService: JwtService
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
      const user_name = await this.generateUniqueUsername(
        accountDetailsDTO.account_name
      );
      const randomPassword = generateRandomPassword(8);
      const password = await hash(randomPassword, 10);
      const newAccount = this.accountRepository.create({
        ...accountDetailsDTO,
        role,
        password: password,
        user_name,
        status: accountDetailsDTO.status ? "active" : "inactive",
      });
      if (department) {
        newAccount.departments = [department];
      } else {
        throw new NotFoundException("Department not found");
      }
      const createdAccount = await this.accountRepository.save(newAccount);
      await this.ldapService.createUserWithRole(
        createdAccount.user_name,
        role.role_name,
        role.gid_number.toString(),
        createdAccount.email,
        randomPassword
      );
      await this.mailService.generatePassword(createdAccount, randomPassword);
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
        throw new NotFoundException(this.i18n.getMessage('res.accountNotFound', 'en'));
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
        const role = await this.roleRepository.findOne({
          where: { id: editAccountDTO.roleId },
        });
        account.role = role;

        if (role && previousRole && role.id !== previousRole.id) {
          await this.ldapService.updateUserRoleInLdap(
            account.user_name,
            role.role_name,
            role.gid_number.toString()
          );
        }
      }

      if (editAccountDTO.departmentIds) {
        const departments = await this.departmentRepository.findByIds(
          editAccountDTO.departmentIds
        );
        account.departments = departments;
      }

      await this.accountRepository.save(account);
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
      const account = await this.accountRepository.findOneOrFail({
        where: { id: accountId },
        relations: ["role", "departments"],
      });
      if (!account) {
        throw new NotFoundException(this.i18n.getMessage('res.accountNotFound', 'en'));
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
      await this.accountRepository.findAndCount(queryOptions);

    const transformedData = plainToInstance(AccountResponseDto, data, {
      excludeExtraneousValues: true,
    });
    const send_data = { data: transformedData, total, pagination };
    return PaginationResponse(send_data);
  }

  async forGotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<any> {
    try {
      const account = await this.accountRepository.findOne({
        where: { email: forgotPasswordDto.email },
      });
      if (!account) {
        throw new NotFoundException(this.i18n.getMessage("res.accountFound", "en"));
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

  async verifyOtp(verifyOtpDto: VerifyOtpDto): Promise<any> {
    try {
      const { email, otp } = verifyOtpDto;
      const isValidOtp = await this.otpService.validateOtp(email, otp);
      const account = await this.accountRepository.findOne({
        where: { email: email },
      });
      const payload = {
        name: account.account_name,
        email: account.email,
      };
      if (isValidOtp) {
        const token = await this.jwtService.signAsync(payload, {
          secret: account.password,
        });

        return {
          message: this.i18n.getMessage("res.otpVerified", "en"),
          data: plainToInstance(AccountResponseDto, account),
          token: token,
          statusCode: HttpStatus.OK,
        };
      } else {
        throw new HttpException(this.i18n.getMessage("res.otpFalied", "en"), HttpStatus.UNAUTHORIZED);
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  async setPassword(account_id: number, setPasswordDto: SetPasswordDto) {
    try {
      const account = await this.accountRepository.findOne({
        where: { id: account_id },
      });
      if (account) {
        await this.ldapService.updateUserPassword(
          account.user_name,
          setPasswordDto.password
        );
        const password = await hash(setPasswordDto.password, 10);
        account.password = password;
        const saved_account = await this.accountRepository.save(account);
        return {
          message: this.i18n.getMessage("res.passwordUpdate", "en"),
          data: plainToInstance(AccountResponseDto, saved_account),
          statusCode: HttpStatus.OK,
        };
      } else {
        throw new NotFoundException(this.i18n.getMessage("res.accountFound", "en"));
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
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
    const account = await this.accountRepository.findOne({
      where: { account_name: username },
    });
    return !!account;
  }
}
