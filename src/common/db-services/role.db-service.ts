import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { Role } from "../entities/role.entity";

@Injectable()
export class RoleDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>;

    async create(payload: Role): Promise<Role> {
        try {
            return await this.roleRepository.save(payload);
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

    async update(payload: Role): Promise<Role> {
        try {
            return await this.roleRepository.save(payload);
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

    async findOne(query: FindOneOptions<Role>): Promise<any> {
        try {
            return await this.roleRepository.findOne(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }

    async find(query: FindManyOptions<Role>): Promise<any> {
        try {
            return await this.roleRepository.find(query);
        } catch (err) {
            throw new BadGatewayException(this.i18n.getMessage("res.retrievaldepartmentSuccess"), {
                cause: new Error(),
                description: err?.driverError?.sqlMessage,
            });
        }
    }
}