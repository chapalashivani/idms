import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { Department } from "../entities/department.entity";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";

@Injectable()
export class DepartmentDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>;

    async save(payload: Department): Promise<Department> {
        try {
            return await this.departmentRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<Department>): Promise<any> {
        try {
            return await this.departmentRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<Department>): Promise<any> {
        try {
            return await this.departmentRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAll(): Promise<any> {
        try {
            return await this.departmentRepository.find();
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<Department>): Promise<any> {
        try {
            return await this.departmentRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }
}