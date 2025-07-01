import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError } from "src/api/i18n/i18nIdms.service";
import { Notifications } from "../entities/notifications.entity";


@Injectable()
export class NotificationsDbService {

  constructor(){}

  @InjectRepository(Notifications)
  private readonly notificationRepository: Repository<Notifications>;

    async save(payload: Notifications): Promise<Notifications> {
        try {
            return await this.notificationRepository.save(payload);
        } catch (err) {
            // console.log(err)
            throw new CustomError({code:11004})
        }
    }

    async saveMultiple(payloads: Notifications[]): Promise<Notifications[]> {
        try {
            return await this.notificationRepository.save(payloads);
        } catch (err) {
            console.log(err)
            throw new CustomError({ code: 11004 });
        }
    }

    async update(filter:any,body:any):Promise<any>{
        try {
            return await this.notificationRepository.update(filter,body);
        } catch (err) {
            throw new CustomError({code:11004})
        }
    }
  
    async findOne(query: FindOneOptions<Notifications>): Promise<any> {
        try {
            return await this.notificationRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004})
        }
    }
  
    async find(query: FindManyOptions<Notifications>): Promise<any> {
        try {
            return await this.notificationRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004})
        }
    }
  
    async findAndCount(query: FindManyOptions<Notifications>): Promise<any> {
        try {
            return await this.notificationRepository.findAndCount(query);
        } catch (err) {
            throw new Error(err?.driverError?.sqlMessage)
        }
    }

    async count(query: FindManyOptions<Notifications> | any): Promise<number> {
    try {
        return await this.notificationRepository.count(query);
    } catch (err) {
        throw new CustomError({ code: 11004 });
    }
    }

}

