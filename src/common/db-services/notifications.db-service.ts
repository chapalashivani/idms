import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError } from "src/api/i18n/i18nIdms.service";
import { NotificationsDb } from "../entities/notifications.entity";


@Injectable()
export class NotificationsDbService {

  constructor(){}

  @InjectRepository(NotificationsDb)
  private readonly notificationRepository: Repository<NotificationsDb>;

    async save(payload: NotificationsDb): Promise<NotificationsDb> {
        try {
            return await this.notificationRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004})
        }
    }
  
    async findOne(query: FindOneOptions<NotificationsDb>): Promise<any> {
        try {
            return await this.notificationRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004})
        }
    }
  
    async find(query: FindManyOptions<NotificationsDb>): Promise<any> {
        try {
            return await this.notificationRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004})
        }
    }
  
    async findAndCount(query: FindManyOptions<NotificationsDb>): Promise<any> {
        try {
            return await this.notificationRepository.findAndCount(query);
        } catch (err) {
            throw new Error(err?.driverError?.sqlMessage)
        }
    }

    async count(query: FindManyOptions<NotificationsDb> | any): Promise<number> {
    try {
        return await this.notificationRepository.count(query);
    } catch (err) {
        throw new CustomError({ code: 11004 });
    }
    }

}

