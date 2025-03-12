import{ Injectable } from '@nestjs/common';
import { TaskNotes } from '../entities/task-notes.entity';
import { Repository,FindOneOptions,FindManyOptions } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomError } from 'src/api/i18n/i18nIdms.service';
@Injectable()
export class TaskNotesDbService {
  constructor() {}
  @InjectRepository(TaskNotes)
    private readonly taskNotesRepository: Repository<TaskNotes>;

    async save(payload: TaskNotes): Promise<TaskNotes> {
        try{
            return await this.taskNotesRepository.save(payload);
        }
        catch(err){
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<TaskNotes>): Promise<any> {
        try {
            return await this.taskNotesRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async findAndCount(query: FindManyOptions<TaskNotes>): Promise<any> {
        try {
            return await this.taskNotesRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

}
