import { BadGatewayException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Brackets, FindManyOptions, FindOneOptions, Repository } from "typeorm";
import { CustomError, I18nIdmsService } from "src/api/i18n/i18nIdms.service";
import { TaskTable } from "../entities/task.entity";
import { endOfDay, startOfDay } from "date-fns";
import { createQueryBuilder } from "typeorm";
import { Status } from "src/utility/constants.utils";


@Injectable()
export class TaskTableDbService {
    constructor(
        private readonly i18n: I18nIdmsService
    ) { }
    @InjectRepository(TaskTable)
    private readonly taskRepository: Repository<TaskTable>;

    async save(payload: TaskTable): Promise<TaskTable> {
        try {
            return await this.taskRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async update(criteria: any, payload: Partial<TaskTable>): Promise<any> {
      try {
          return await this.taskRepository.update(criteria, payload);
      } catch (err) {
          throw new CustomError({ code: 11004, error: err?.message });
      }
    }
  
    async saveMultiple(payload: TaskTable[]): Promise<TaskTable[]> {
        try {
            return await this.taskRepository.save(payload);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findOne(query: FindOneOptions<TaskTable>): Promise<any> {
        try {
            return await this.taskRepository.findOne(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
            // throw new Error(err?.message)
        }
    }

    async find(query: FindManyOptions<TaskTable>): Promise<any> {
        try {
            return await this.taskRepository.find(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findAndCount(query: FindManyOptions<TaskTable>): Promise<any> {
        try {
            return await this.taskRepository.findAndCount(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async count(query: FindManyOptions<TaskTable>): Promise<any> {
        try {
            return await this.taskRepository.count(query);
        } catch (err) {
            throw new CustomError({code:11004,error:err?.message})
        }
    }

    async findByIds(payload): Promise<any> {
      try {
          return await this.taskRepository.findByIds(payload);
      } catch (err) {
          throw new CustomError({ code: 11004, error: err?.message });
      }
    }

    async getFilteredStatusCounts(filter_input: any,param): Promise<any> {
        try {
          const query = this.taskRepository
            .createQueryBuilder("task")
            .leftJoin("task.status", "status")
            .leftJoin("task.watchers", "watcher")
            .leftJoin("task.folder", "folder")
            .leftJoin("task.task_master", "task_master")
            .select("status.id", "id")
            .addSelect("status.name", "status")
            .addSelect("COUNT(DISTINCT task.id)", "count")
            .where("task.is_deleted = false")
            .andWhere("task.is_active = true");
      
            // console.log(filter_input);
            
          // Dynamically apply filters
          if (filter_input?.department) {
            query.andWhere("task.department = :department", { department: filter_input.department });
          }

          // if (filter_input?.division) {
          //   query.andWhere("task.division IN (:...division)", { division: filter_input.division });
          // }

          // if (filter_input.division) {
          //   query.andWhere("task.divisionId IN (:...division)", { division: filter_input.division });
          // }
          if (Array.isArray(filter_input.division) && filter_input.division.length > 0) {
            query.andWhere("task.divisionId IN (:...division)", { division: filter_input.division });
          } else {
            if(param.type == 'all_task') {
              // Empty array means no division matches — force empty result
              query.andWhere("task.divisionId IS NULL AND task.divisionId IS NOT NULL");
            }

          }

          // if (filter_input?.status) {
          //   query.andWhere("task.status = :status", { status: filter_input.status });
          // }
      
          if (filter_input?.step) {
            query.andWhere("task.step = :step", { step: filter_input.step });
          }
      
          if (filter_input?.assigned_to) {
            query.andWhere("task.assigned_to = :assigned_to", { assigned_to: filter_input.assigned_to});
          }
      
          if (filter_input?.file_number) {
            query.andWhere("task.file_number = :file_number", { file_number: filter_input.file_number });
          }

          if (filter_input?.priority) {
            query.andWhere("task.priority = :priority", { priority: filter_input.priority });
          }

          if (filter_input?.watchers) {
            query.andWhere("watcher.id IN (:watcherId)", { watcherId: filter_input.watchers });
          }

          if (filter_input?.file_type) {
            query.andWhere("task.file_type = :file_type", { file_type: filter_input.file_type });
          }
      
          if (filter_input?.due_start_date && filter_input?.due_end_date) {
            query.andWhere("task.due_date BETWEEN :startDue AND :endDue", {
              startDue: startOfDay(new Date(filter_input.due_start_date)),
              endDue: endOfDay(new Date(filter_input.due_end_date)),
            });
          }
      
          if (filter_input?.start_date && filter_input?.end_date) {
            query.andWhere("task.created_at BETWEEN :startCreated AND :endCreated", {
              startCreated: startOfDay(new Date(filter_input.start_date)),
              endCreated: endOfDay(new Date(filter_input.end_date)),
            });
          }

          if (filter_input?.document_start_date && filter_input?.document_end_date) {
            query.andWhere("folder.created_at BETWEEN :startCreated AND :endCreated", {
              startCreated: startOfDay(new Date(filter_input.document_start_date)),
              endCreated: endOfDay(new Date(filter_input.document_end_date)),
            });
          }
          
          if (filter_input?.search) {
            const searchValue = `%${filter_input.search}%`;
            const searchFields = filter_input.search_by.split(",");
          
            query.andWhere(
              new Brackets(qb => {
                for (const field of searchFields) {
                  const [alias, column] = field.includes(".") ? field.split(".") : ["task", field.trim()];
                  qb.orWhere(`LOWER(${alias}.${column}) LIKE :search`, { search: searchValue });
                }
              })
            );
          }
          const result = await query.groupBy("status.id").addGroupBy("status.name").getRawMany();
          return result;
        } catch (err) {
          throw new CustomError({ code: 11004, error: err?.message });
        }
      }

    async getOverDueTasks(): Promise<TaskTable[]> {
      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // start of the day
    
        const tasks = await this.taskRepository
          .createQueryBuilder('task')
          .leftJoinAndSelect('task.status', 'status')
          .leftJoinAndSelect('task.watchers', 'watchers')
          .leftJoinAndSelect('task.assigned_to', 'assigned_to')
          .leftJoinAndSelect('task.task_master', 'task_master')
          .leftJoinAndSelect('task.folder', 'folder')
          .where('task.is_deleted = false')
          .andWhere('task.is_active = true')
          .andWhere('task.due_date < :today', { today })
          .andWhere('LOWER(status.name) != :completed', { completed: 'completed' })
          .getMany();
    
        return tasks;
      } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
      }
    }

    async getDueSoonTasks(): Promise<TaskTable[]> {
      try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0); // only date part
    
        const tasks = await this.taskRepository
          .createQueryBuilder('task')
          .leftJoinAndSelect('task.status', 'status')
          .leftJoinAndSelect('task.watchers', 'watchers')
          .leftJoinAndSelect('task.assigned_to', 'assigned_to')
          .leftJoinAndSelect('task.task_master', 'task_master')
          .where('task.is_deleted = false')
          .andWhere('task.is_active = true')
          .andWhere('task.due_date = :tomorrow', { tomorrow })
          .andWhere('LOWER(status.name) != :completed', { completed: 'completed' })
          .getMany();
    
        return tasks;
      } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
      }
    }

      
    async getActiveTasksCount(): Promise<number> {
      try {
        const result = await this.taskRepository.query(`
          SELECT COUNT(*) as count
          FROM tbl_task task
          LEFT JOIN tbl_status status ON task.statusId = status.id
          WHERE task.is_deleted = false
            AND task.is_active = true
            AND status.name IN ('Todo', 'Inprogress', 'Inreview')
        `);

        // MySQL returns count as string; convert to number
        return parseInt(result[0]?.count || '0', 10);
      } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
      }
    }

    async getActiveTasksCountByUser(userId: string, startDate?: string, endDate?: string): Promise<number> {
      try {
        let query = `
          SELECT COUNT(*) as count
          FROM tbl_task task
          LEFT JOIN tbl_status status ON task.statusId = status.id
          WHERE task.is_deleted = false
            AND task.is_active = true
            AND status.name IN ('Todo', 'Inprogress', 'Inreview')
            AND task.assignedToId = ?
        `;
    
        const params = [userId];
    
        if (startDate && endDate) {
          query += ` AND task.created_at BETWEEN ? AND ?`;
          params.push(startDate, endDate);
        }
    
        const result = await this.taskRepository.query(query, params);
        return parseInt(result[0]?.count || '0', 10);
      } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
      }
    }
    
    async getCriticalOverdueCount(userId: string, startDate?: string, endDate?: string): Promise<number> {
      try {
        let query = `
          SELECT COUNT(*) AS count
          FROM tbl_task task
          LEFT JOIN tbl_status status ON task.statusId = status.id
          WHERE task.is_deleted = false
            AND task.is_active = true
            AND task.assignedToId = ?
            AND task.priority = 1
            AND task.due_date < CURRENT_DATE
            AND (status.name IS NULL OR status.name NOT IN ('Completed', 'Cancelled'))
        `;
    
        const params = [userId];
    
        if (startDate && endDate) {
          query += ` AND task.created_at BETWEEN ? AND ?`;
          params.push(startDate, endDate);
        }
    
        const result = await this.taskRepository.query(query, params);
        return parseInt(result[0]?.count || '0', 10);
      } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
      }
    }
    
    async getPendingReviewCount(userId: string, startDate?: string, endDate?: string): Promise<number> {
      try {
        let query = `
          SELECT COUNT(*) AS count
          FROM tbl_task task
          LEFT JOIN tbl_status status ON task.statusId = status.id
          WHERE task.is_deleted = false
            AND task.is_active = true
            AND task.assignedToId = ?
            AND status.name = 'Inreview'
        `;
    
        const params = [userId];
    
        if (startDate && endDate) {
          query += ` AND task.created_at BETWEEN ? AND ?`;
          params.push(startDate, endDate);
        }
    
        const result = await this.taskRepository.query(query, params);
        return parseInt(result[0]?.count || '0', 10);
      } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
      }
    }
    
    async getActiveTasksCountUser(user_ids:string[]): Promise<number> {
      try {
        const user = user_ids.map(() => '?').join(', ');
        let query = `SELECT u.id AS user_id,Count(t.id) AS task_count  FROM   tbl_account u
          LEFT JOIN tbl_task t ON t.assignedToId  = u.id AND t.is_deleted = false AND t.is_active = true
          LEFT JOIN tbl_status ts ON ts.id = t.statusId AND ts.name Not In ('${Status.COMPLETED}', '${Status.UNASSIGNED}')
          WHERE  u.id IN (${user})
          GROUP  BY u.id
          ORDER  BY task_count ASC
          limit 1;`
      
    
        const params = [...user_ids];
        const data = await this.taskRepository.query(query, params);
        return data.length ? data[0].user_id : null;
      } catch (err) {
        throw new CustomError({ code: 11004, error: err?.message });
      }
    }

    async hasIncompleteTasksForAccount(accountId: string): Promise<boolean> {
      const taskAlias = "task";

      const qb = this.taskRepository
        .createQueryBuilder(taskAlias)
        .leftJoin(`${taskAlias}.status`, "status")
        .leftJoin(`${taskAlias}.watchers`, "watcher")
        .leftJoin(`${taskAlias}.task_notes`, "task_notes")
        // .leftJoin("task_notes.mentioned_users", "mentioned_user")
        .where(`${taskAlias}.is_active = true`)
        .andWhere(`${taskAlias}.is_deleted = false`)
        .andWhere(`(task.assigned_to = :accountId OR watcher.id = :accountId )`, { accountId }) // OR mentioned_user.id = :accountId
        .andWhere(`LOWER(status.name) != '${Status.COMPLETED}'`)
        .limit(1); // Just need to know if one exists

      const result = await qb.getOne();
      return !!result;
    }


}
