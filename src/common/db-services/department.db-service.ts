import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { Department } from "../entities/department.entity";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";

@Injectable()
export class DepartmentDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(Department)
    private readonly departmentRepository: Repository<Department>;

    async create(payload: Department): Promise<Department> {
        try {
            return await this.departmentRepository.save(payload);
        } catch (err) {
            throw new BadGatewayException(
                this.i18n.getMessage("res.createdepartmentError"),
                {
                    cause: new Error(),
                    description: err?.driverError?.sqlMessage,
                }
            );
        }
    }

    async update(payload: Department): Promise<Department> {
        try {
            return await this.departmentRepository.save(payload);
        } catch (err) {
            throw new BadGatewayException(
                this.i18n.getMessage("res.updatedepartmentError"),
                {
                    cause: new Error(),
                    description: err?.driverError?.sqlMessage,
                }
            );
        }
    }

    async findOne(query: FindOneOptions<Department>): Promise<any> {
        try {
            return await this.departmentRepository.findOne(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }

    async find(query: FindManyOptions<Department>): Promise<any> {
        try {
            return await this.departmentRepository.find(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }

    async findAndCount(query: FindManyOptions<Department>): Promise<any> {
        try {
            return await this.departmentRepository.findAndCount(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }
}