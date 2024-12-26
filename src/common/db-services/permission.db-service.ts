import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Permission } from "../entities/permission.entity";

@Injectable()
export class PermissionDbService {
    constructor(
        @InjectRepository(Permission)
        private readonly permissionRepository: Repository<Permission>,
        private readonly i18n: I18nIdmsService
    ) { }
   

    async save(payload: Permission): Promise<Permission> {
        try {
            return await this.permissionRepository.save(payload);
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

    async update(payload: Permission): Promise<Permission> {
        try {
            return await this.permissionRepository.save(payload);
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

    async findOne(query: FindOneOptions<Permission>): Promise<any> {
        try {
            return await this.permissionRepository.findOne(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }

    async find(query: FindManyOptions<Permission>): Promise<any> {
        try {
            return await this.permissionRepository.find(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }

    async findAndCount(query: FindManyOptions<Permission>): Promise<any> {
        try {
            return await this.permissionRepository.findAndCount(query);
        } catch (err) {
            throw new Error(err?.driverError?.sqlMessage)
        }
    }
}