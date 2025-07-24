import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Not, Repository } from "typeorm";
import { Department } from "src/common/entities/department.entity";
import { Account } from "src/common/entities/account.entity";
import {
  DepartmentCreationDTO,
  DepartmentUpdateDTO,
} from "./dto/department.dto";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { plainToInstance } from "class-transformer";
import {
  DepartmentListResponseDto
} from "./types/departmentResponse.type";
import { FilterMapper } from "src/utility/filter.mapper";
import { AccountDbService } from "src/common/db-services/account.db-service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";

@Injectable()
export class DepartmentService {

  constructor(
    private readonly departmentDbService: DepartmentDbService,
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService
  ) {}
  async createDepartment(req,res,body: DepartmentCreationDTO): Promise<any> {
    try {

      let departmentBind = await new Department().bind({
        ...body,
        created_by: req?.user?.id
      });
      const createDepartment = await this.departmentDbService.save(departmentBind);


      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"create",source:'Department'}, "en", {
            id: createDepartment?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async updateDepartment(req,res,body: DepartmentCreationDTO): Promise<any> {
    try {
      const findDepartment = await this.departmentDbService.findOne({where:{id:req?.params.id,is_active:true,is_deleted:false}})

      if (!findDepartment) {
        throw new CustomError({ code: 11002, source: "Department" });
      }

      let departmentBind = await new Department().bind({
        ...body,
        id:req?.params.id,
        createdBy: req?.user?.id
      });
      const updateDepartment = await this.departmentDbService.save(departmentBind);
      // const action = `A new department ${createDepartment.department_name} created by ${create_byUser.account_name}`;
      // this.eventEmitter.emit("event.data.audit", {
      //   action: action,
      //   account: create_byUser,
      // });

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"update",source:'Department'}, "en", {
            id: updateDepartment?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getDepartment(req,res): Promise<any> {
    try{
    const findDepartment = await this.departmentDbService.findOne({where:{id:req?.params.id,is_active:true,is_deleted:false},relations:['created_by']})
    return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"retrived",source:'Department'}, "en",plainToInstance(DepartmentListResponseDto,findDepartment))
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listDepartments(req,res,param: SearchInputDto, body) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "department_name";
      if (!filter_input.is_temp || filter_input.is_temp === "false") {
        filter_input.department_name = Not('Temp');
      }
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
        await this.departmentDbService.findAndCount(searchFilter);
      const transformedData = plainToInstance(DepartmentListResponseDto, data, {
        excludeExtraneousValues: true,
      });
      const send_data = { data: transformedData, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            {actions:"retrived",source:"Department"},
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllDepartments(req, res): Promise<any> {
    try {
      const result = await this.departmentDbService.find({where: { department_name: Not("Temp") }});
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Department" },
          "en",
          plainToInstance(DepartmentListResponseDto, result, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listAllDepartmentsForRole(req, res): Promise<any> {
    try {
      const result = await this.departmentDbService.find({});
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Department" },
          "en",
          plainToInstance(DepartmentListResponseDto, result, {
            excludeExtraneousValues: true,
          })
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async deleteDepartment(req,res):Promise<any>{
    try{
      const department=await this.departmentDbService.findOne({where:{id:req?.params.id,is_active:true,is_deleted:false}})
      if(!department){
        throw new CustomError({ code: 11002, source: "Department" });
      }
      const departmentBind= new Department().bind({
        id:req.params.id,
        is_active:false,
        is_deleted:true,
        deleted_by: req?.user?.id,
        deleted_at: new Date()
      })
    const savedDepartment=  await this.departmentDbService.save(departmentBind)
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({actions:"deleted",source:'Department'}, "en", {
            id: savedDepartment?.id,
          })
        );
    }
    catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
