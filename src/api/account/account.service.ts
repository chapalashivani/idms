import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Account } from "src/common/entities/account.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Like, Repository } from "typeorm";
import {
  AccountDetailsDTO,
  CreateAccountDto,
  EditAccountDTO,
  EditFirstLoginDTO
} from "./dto/account.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import { AccountListResponseDto, AccountResponseDto } from "./types/accountResponse.type";
import { Department } from "src/common/entities/department.entity";
import { FilterMapper } from "src/utility/filter.mapper";
import { MailService } from "../mail/mail.service";
import { hash } from "bcrypt";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { RoleDbService } from "src/common/db-services/role.db-service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { Request,Response } from "express";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { GroupDbService } from "src/common/db-services/group.db-service";
import { SocketGateway } from "src/api/socket/socket.gateway";
import { SocketService } from "../socket/socket.service";
import { formatDate, SOCKET_MESSAGE } from "src/utility/constants.utils";
import { AuditType } from "src/common/entities/audit.entity";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { v4 as uuidv4 } from "uuid";
import { xlsxExport } from "src/utility/xlsx.report";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { TaskTable } from "src/common/entities/task.entity";
import { DivisionDbService } from "src/common/db-services/division.db-service";

@Injectable()
export class AccountService {
  constructor(
    private eventEmitter: EventEmitter2,
    private readonly socketService: SocketService,
    private readonly accountDbService: AccountDbService,
    private readonly roleDbService: RoleDbService,
    private readonly departmentDbService: DepartmentDbService,
    private readonly i18n: I18nIdmsService,
    // private ldapService: LdapService,
    private readonly groupDbService: GroupDbService,
    private mailService: MailService,
    private socketGateway: SocketGateway,
    private taskTableDbService:TaskTableDbService,
    private divisionDbService:DivisionDbService,
  ) {}

  async editAccount(
    req,
    res,
    accountId: string,
    editAccountDTO: EditAccountDTO
  ): Promise<any> {
    try {
      const account = await this.accountDbService.findOne({
        where: { id: accountId },
        // relations: ["departments"],
      });

      if (!account) {
        throw new CustomError({ code: 11002, source: "Account" });
      }

      const isDeactivating = editAccountDTO.is_active === false
      // const wasActive = account.is_active;

      if (isDeactivating) {
        const hasIncomplete = await this.taskTableDbService.hasIncompleteTasksForAccount(accountId);
        if (hasIncomplete) {
        throw new CustomError({
          code: 110054,
          source: "Account",
        });
        }
      }

      let accountBind = await new Account().bind({
        ...editAccountDTO,
        id: accountId,
        updated_by:req?.user?.id,
      });

      const updatedAccount = await this.accountDbService.save(accountBind);
      // console.log(updatedAccount,"updatedAccount")
      if (!updatedAccount.is_active) {
        let socketsesssion = await this.socketService.getSessions({
          user:{
            id:accountId
          }
        });
        if(socketsesssion && socketsesssion.length) {
          await this.socketGateway.handleMessage({user_id: updatedAccount.id},socketsesssion.map(i=>i.id),SOCKET_MESSAGE.ACCOUNT_DEACTIVATED);
          await this.socketService.deleteSession({
            user:{ 
              id:updatedAccount.id
            }
          });
        }
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:"Account"}, "en", {
            id: updatedAccount?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async editIsFirstLogin( req,res,accountId: string,editFirstLoginDTO: EditFirstLoginDTO){
    try{
     const account=  await this.accountDbService.findOne({where:{id: accountId}})
      if (!account) {
        throw new CustomError({ code: 11002, source: "Account" });
      }
      
      let accountBind = await new Account().bind({
        ...editFirstLoginDTO,
        id: accountId,
        updated_by:req?.user?.id,
      });
      const updatedAccount = await this.accountDbService.save(accountBind);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:"First Login"}, "en", {
            id: updatedAccount?.id,
          })
        );
    }
    catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getAccount(
    req: Request,
    res: Response,
    accountId: string
  ): Promise<any> {
    try {
      let account = await this.accountDbService.findOne({
        where: { id: accountId },
        relations: ["groups","groups.roles","groups.roles.permissions"],
      });

      if (!account) {
        throw new CustomError({ code: 11002, source: "Account" });
      }
      
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            {actions:"retrived",source:"Account"},
            "en",
            plainToInstance(AccountResponseDto, account)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAccounts(req: Request, res: Response, param: SearchInputDto, body) {
    try{
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "account_name";
      // let accountIds: number[] = [];

      // if(filter_input.group_id && filter_input.role_id){
      //   const groupData=await this.groupDbService.findOne({where:{id: filter_input.group_id,is_deleted:false,roles:{id:filter_input.role_id}},relations:["users","roles"]})
      //    accountIds=groupData?.users.map((acc)=>acc.id)
      //   delete filter_input.group_id
      //   delete filter_input.role_id
      //   filter_input.id = In(accountIds ? accountIds : []);
      // } else if(filter_input.group_id){
      //   const groupData=await this.groupDbService.findOne({where:{id: filter_input.group_id,is_deleted:false},relations:["users","roles"]})
      //    accountIds=groupData?.users.map((acc)=>acc.id)
      //   delete filter_input.group_id
      //   filter_input.id = In(accountIds ? accountIds : []);  
      // } else if(filter_input.role_id){
      //   const groups=await this.groupDbService.find({ where: { roles: { id: filter_input.role_id } }, relations: ["roles","users"] })
      //   for (const group of groups) {
      //     if (group.users && group.users.length > 0) {
      //       for (const user of group.users) {
      //         accountIds.push(user.id); 
      //       }
      //     }
      //   }
        
      //   delete filter_input.role_id
      //   filter_input.id = In(accountIds ? accountIds : []);
        
      // }  

      if(filter_input.group_id) {
        filter_input.groups = {
          id:filter_input.group_id
        }
        delete filter_input.group_id;
      }

      if(filter_input.role_id) {
        filter_input.groups = {
          roles:{
            id:filter_input.role_id
          }
        }
        delete filter_input.role_id;
      }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination; 
      
      const searchFilter: any = {
        where:filters,
        skip,
        take,
        order
      };
      const [data, total] =
        await this.accountDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(AccountListResponseDto, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            {actions:"retrived",source:"Account"},
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async DocumentAccountsList(req: Request, res: Response, param: SearchInputDto, body) {
    try{
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "account_name";
      filter_input.is_active = true;
      filter_input.is_deleted = false;
      if(filter_input.document) {
        filter_input.groups = {
          is_deleted:false,
          roles:{
            is_active: true,
            is_deleted:false,
            permissions:{
              entity_setting:{
                id:filter_input.document
              },
              permission_name: Like('%:view%')
            }
          }
        }
        delete filter_input.document;
      } 

      if(filter_input.division) {
        const division = await this.divisionDbService.findOne({
          where: { 
            id: filter_input.division, is_active: true, is_deleted: false 
          },
          relations: ["accounts", "accounts.account"]
        })
        let assigned_users = division?.accounts?.map((d) => d.account?.id);
        filter_input.id = In(assigned_users)
        delete filter_input.division;
      }

      if(filter_input.step) {
        filter_input.steps = {
          id:filter_input.step
        }
        delete filter_input.step;
      }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination; 
      
      const searchFilter: any = {
        where:filters,
        skip,
        take,
        order
      };
      const [data, total] =
        await this.accountDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(AccountListResponseDto, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            {actions:"retrived",source:"Account"},
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  // async forGotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<any> {
  //   try {
  //     const account = await this.accountDbService.findOne({
  //       where: { email: forgotPasswordDto.email },
  //     });
  //     if (!account) {
  //       throw new NotFoundException(
  //         this.i18n.getMessage("res.accountFound", "en")
  //       );
  //     }
  //     const otp = this.otpService.generateOtp(forgotPasswordDto.email);
  //     await this.mailService.sendOtp(account, otp);
  //     return {
  //       message: this.i18n.getMessage("res.otpSend", "en"),
  //       statusCode: HttpStatus.OK,
  //     };
  //   } catch (error) {
  //     throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
  //   }
  // }

  // async setPassword(account_id: number, setPasswordDto: SetPasswordDto) {
  //   try {
  //     const account = await this.accountDbService.findOne({
  //       where: { id: account_id },
  //     });
  //     if (account) {
  //       const saved_account = await this.accountDbService.create(account);
  //       return {
  //         message: this.i18n.getMessage("res.passwordUpdate", "en"),
  //         data: plainToInstance(AccountResponseDto, saved_account),
  //         statusCode: HttpStatus.OK,
  //       };
  //     } else {
  //       throw new NotFoundException(
  //         this.i18n.getMessage("res.accountFound", "en")
  //       );
  //     }
  //   } catch (error) {
  //     throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
  //   }
  // }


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

  async findByEmailWithRole(email: string): Promise<Account | null> {
    return this.accountDbService.findOne({
      where: { email },
    });
  }

  async logout(res,req) {
    try {
      // console.log(req?.user)
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "user_logged_out",
          user_name:req?.user.user_name
        }, "en"
      )
      // const action=`<b>${req?.user.user_name}</b> logout`
      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by: req?.user?.id,
        audit_type: AuditType.LOGOUT,
        color_code:audit_message["color_code"]
      });
      await this.taskTableDbService.update(
        {
        locked_by: { id: req?.user?.id },
        is_active:true,
        is_deleted:false,
        is_locked:true
      },
        { 
        locked_by: null, 
        is_locked:false,
        updated_by: req?.user?.id,
        released_by:req?.user.id
         }
      )
      
      
      let socketsesssion = await this.socketService.getSessions({
        user:{
          id:req?.user?.id
        }
      });
      // console.log(socketsesssion,"socketsesssion")
      if(socketsesssion && socketsesssion.length) {
        await this.socketGateway.handleMessage({user_id: req?.user?.id},socketsesssion.map(i=>i.id),SOCKET_MESSAGE.LOG_OUT);
        await this.socketService.deleteSession({
          user:{ 
            id:req?.user?.id
          }
        });
      }
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess({actions:"logout"}, "en", req?.user?.id)
      );
    } catch(e) {
      throw new HttpException(e.message, HttpStatus.BAD_REQUEST);
    }
  }

  async invalidatePreviousSessions(account: Account): Promise<string> {
    const previousBrowserId = account.browser_id;
    if (previousBrowserId){
      const oldSessions = await this.socketService.getSessions({ browser_id: previousBrowserId });
      const socketIds = oldSessions.map((sess) => sess.socket);
      // console.log("socketIds to remove:--", socketIds);
      if (socketIds.length > 0) {
        await this.socketGateway.handleMessage(
          { user_id: account.id },
          socketIds,
          SOCKET_MESSAGE.LOG_OUT
        );
    
        await this.socketService.deleteSession({ browser_id: previousBrowserId });
      }
    }
    
    const newBrowserId = uuidv4();
    account.browser_id = newBrowserId;

    await this.accountDbService.save(account);
    return newBrowserId;
  }

  async saveAccount(account: Account): Promise<Account> {
    try {
      return await this.accountDbService.save(account);
    } catch (error) {
      // You can customize the error handling or logging here as needed
      throw new Error(`Failed to save account: ${error?.message || 'Unknown error'}`);
    }
  }

  async exportAccounts(req,res,param):Promise<any>{
    try{
      const{ body,user}=req
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "account_name";
      let accountIds: number[] = [];

      if(filter_input.group_id && filter_input.role_id){
        const groupData=await this.groupDbService.findOne({where:{id: filter_input.group_id,is_deleted:false,roles:{id:filter_input.role_id}},relations:["users","roles"]})
         accountIds=groupData?.users.map((acc)=>acc.id)
        delete filter_input.group_id
        delete filter_input.role_id
        filter_input.id = In(accountIds ? accountIds : []);
      } 
      else if(filter_input.group_id){
        const groupData=await this.groupDbService.findOne({where:{id: filter_input.group_id,is_deleted:false},relations:["users","roles"]})
         accountIds=groupData?.users.map((acc)=>acc.id)
        delete filter_input.group_id
        filter_input.id = In(accountIds ? accountIds : []);  
      }
  
      else if(filter_input.role_id){
        const groups=await this.groupDbService.find({ where: { roles: { id: filter_input.role_id } }, relations: ["roles","users"] })
        for (const group of groups) {
          if (group.users && group.users.length > 0) {
            for (const user of group.users) {
              accountIds.push(user.id); 
            }
          }
        }
        delete filter_input.role_id
        filter_input.id = In(accountIds ? accountIds : []);
      }  
      const filters = FilterMapper(filter_input, param);
       
      const searchFilter: any = {
        where:filters,
      };
      const data =
        await this.accountDbService.find(searchFilter);

      if (!data || data.length === 0) {
        throw new Error("No accounts found");
      }

       const currentDate = new Date().toISOString().split("T")[0];
              const headerRow = [
                "Account Name",
                "User Name",
                "Email",
                "Status",
                "Created At",
              ];
      
              const taskData = data.map((record) => [
                record?.account_name || "-",
                record?.user_name,
                record?.email || "-",
                record?.is_active === true? "Active": record?.is_active === false  ? "Inactive" : "-",
                formatDate(record?.created_at,user),
              ]);
              const filename = `account_list_${currentDate}.xlsx`;
              const csvBuffer = await xlsxExport(taskData, headerRow, "All Account List");
              return { stream: Buffer.from(csvBuffer), filename};
    }
    catch(e){
      throw new HttpException(e.message, HttpStatus.BAD_REQUEST);
    }
  }

}
