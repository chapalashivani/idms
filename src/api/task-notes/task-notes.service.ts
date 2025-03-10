import { Injectable } from "@nestjs/common";
import { TaskNotesDbService } from "src/common/db-services/task-notes.db-service";
import { TaskNotes } from "src/common/entities/task-notes.entity";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { EditTaskNotesDto } from "./dto/task-notes.dto";
import { plainToInstance } from "class-transformer";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { AuditType } from "src/common/entities/audit.entity";


@Injectable()
export class TaskNotesService {
  constructor(
    private readonly taskNotesDbService:TaskNotesDbService,
    private readonly i18n: I18nIdmsService,
    private readonly departmentsDbService: DepartmentDbService,
    private eventEmitter: EventEmitter2,
  ) {}

  async createTaskNotes(req, res): Promise<any> {
    try {
      const {body} =req;
      const task = await this.departmentsDbService.findOne({where:{id:body?.taskId},relations:["folder"]})
      if(!task){
        throw new CustomError({ code: 11002, source: "Task" });
      }
      const taskNotesBind = new TaskNotes().bind({
        ...body,
        created_by: req?.user?.id,
      });
      const createTaskNotes = await this.taskNotesDbService.save(taskNotesBind);
      const action = `Task note created for ${task?.folder?.folder_name}`;
      this.eventEmitter.emit("event.data.audit", {
        action: action,
        created_by: req?.user?.id,
        audit_type: AuditType.TASK,
        folder: body?.taskId?.folder,
        claim_number:  body?.taskId?.folder?.claim_number,
        folder_name:  body?.taskId?.folder?.folder_name
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "create", source: 'Task Notes' }, "en", {
            id: createTaskNotes?.id,
          })
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}

 async listTaskNotes(req, res,param: SearchInputDto): Promise<any> {
  try {
    const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      // filter_input.search_by = "step_name";
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by"],
      }
      const [data, total] =
        await this.taskNotesDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
   
    return res.status(200).send(this.i18n.handleSuccess({ actions: "get", source: 'Task Notes' }, "en",  PaginationResponse(send_data) ));
  } catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}

 async edit(req, res): Promise<any> {
  try {
    const {body}=req
    const task = await this.taskNotesDbService.findOne({ where: {id: body.taskId} });
    const findFolderNotes = await this.taskNotesDbService.findOne({
      where: { id: req?.params.id, is_active: true },relations:["folder"]
    });
    if (!findFolderNotes) {
      throw new CustomError({ code: 11002, source: "Task note" });
    }
    let folderNotesBind = await new TaskNotes().bind({
      ...body,
      id: req?.params.id,
      created_by: req?.user?.id,
    });
    const updateTaskNote =
      await this.taskNotesDbService.save(folderNotesBind);
    const action = `Task note is edited in ${task?.folder?.folder_name}`;
    this.eventEmitter.emit("event.data.audit", {
      action: action,
      created_by: req?.user?.id,
      audit_type: AuditType.TASK,
      folder: body?.taskId?.folder,
      claim_name: body?.taskId?.folder?.claim_number,
      folder_name: body?.taskId?.folder?.folder_name,
    });
    return res.status(200).send(
      this.i18n.handleSuccess(
        { actions: "update", source: "Task note" },
        "en",
        {
          id: updateTaskNote?.id,
        }
      )
    );
  } catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}

async getTaskNote(req, res): Promise<any> {
  try {
    const findTaskNote = await this.taskNotesDbService.findOne({
      where: { id: req?.params.id, is_active: true },
      relations: ["created_by"],
    });
    return res
      .status(200)
      .send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Task note" },
          "en",
         findTaskNote
        )
      );
  } catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}


}