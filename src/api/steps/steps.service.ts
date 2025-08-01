import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { StepsTableDbService } from "src/common/db-services/steps.db-service";
import { CreateStepDto, DeleteStepDto, UpdateStepDto } from "./dto/steps.dto";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { StepsTable } from "src/common/entities/steps.entity";
import { Department } from "src/common/entities/department.entity";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { AuditType } from "src/common/entities/audit.entity";
import { In, IsNull, Not } from "typeorm";
import { Account } from "src/common/entities/account.entity";
import { GroupDbService } from "src/common/db-services/group.db-service";
import { TaskTableDbService } from "src/common/db-services/task.db-service";
import { Status } from "src/utility/constants.utils";

@Injectable()
export class StepsService {
  constructor(
    private readonly stepsTableDbService: StepsTableDbService,
    private readonly departmentDbService: DepartmentDbService,
    private readonly i18n: I18nIdmsService,
    private eventEmitter: EventEmitter2,
    private readonly groupDbService: GroupDbService,
    private readonly taskTableDbService: TaskTableDbService
  ) { }

  // Create step
  async createStep(req, res) {
    try {
      const { body } = req;
      const department = await this.departmentDbService.findOne({
        where: { id: body.department },
      });

      if (!department) {
        throw new CustomError({
          code: 11002,
          source: "Department"
        });
      }

      const validate = await this.stepsTableDbService.findOne({
        where: {
          step_name: body.step_name,
          department: { id: body.department },
          division: {id:body?.division},
          is_active: true,
          is_deleted: false
        },
        relations: ["department"],
      });

      if (validate) {
        throw new CustomError({ code: 11015, source: "Step" });
      }

      const stepBind = new StepsTable().bind({
        ...body,
        created_by: req?.user?.id,
        accounts:body?.users.map((d) => {
          return new Account().bind({ id: d });
        }),
      });

      const createStep = await this.stepsTableDbService.save(stepBind);
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "step_created",
          step_name:createStep?.step_name,
          department_name:department?.department_name
        }, "en"
      )
  
      // const action = `<b>New step ${createStep?.step_name} created</b> in <b>${department?.department_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: audit_message["message"],
        created_by: req?.user?.id,
        audit_type: AuditType.STEP,
        color_code:audit_message["color_code"]
      });

      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "create", source: "Step" }, "en", {
          id: createStep?.id,
        })
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  // Get steps list
  async stepList(req, res) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_active = true;
      filter_input.is_deleted = false;
      filter_input.search_by = "step_name";
      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }
      if (filter_input.division) {
        filter_input["division"] = {
          id: filter_input.division,
        };
      }
      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["department","division"],
      };
      const [data, total] =
        await this.stepsTableDbService.findAndCount(searchFilter);
      const send_data = { data: data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Steps" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
  // Get individual step details
  async getStep(req, res) {
    try {
      const findStep = await this.stepsTableDbService.findOne({
        where: {
          id: req?.params?.id,
        },
        relations: ["department","division","accounts"]
      });
      if (!findStep) {
        throw new CustomError({
          code: 11002,
          source: "Step"
        });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Step" },
            "en",
            findStep
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
  // Delete individual step
  async deleteStep(req, res) {
    try {
      const step = await this.stepsTableDbService.findOne({
        where: {
          id: req?.params?.id, is_active: true, is_deleted: false
        },
      });
      if (!step) {
        throw new CustomError({
          code: 11002,
          source: "Step"
        });
      }

      const linkedTasks = await this.taskTableDbService.find({
        where: {
          step: { id: step?.id},
          is_deleted: false,
          is_active: true,
        },
        relations: ["status"]
      });

      const hasIncompleteTask = linkedTasks.some(
          (task: any) => task.status?.name !== Status.COMPLETED
      );

      if (hasIncompleteTask) {
        throw new CustomError({
          code: 110053,
          source: "Step"
        });
      }

      const updateStep = new StepsTable().bind({
        ...step,
        is_deleted: true,
        is_active: false,
        deleted_by: req?.user?.id,
        deleted_at: new Date()
      });
      const result = await this.stepsTableDbService.save(updateStep);
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "step_deleted",
          step_name:result?.step_name
        }, "en"
      )
  
      // const action = `<b>Step deleted: ${result?.step_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: audit_message["message"],
        created_by: req?.user?.id,
        audit_type: AuditType.STEP,
        color_code:audit_message["color_code"]
      });
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "deleted", source: "Step" }, "en", {
          id: result.id,
        })
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }


  // //Delete all steps
  // async bulkDeleteStep(req, res) {
  //   try {
  //     const { step_ids } = req?.body
  //     const steps = await this.stepsTableDbService.find({
  //       where: {
  //         id: In(step_ids), is_active: true, is_deleted: false
  //       },
  //     });

  //     const invalidStepIds = step_ids.filter(id => !steps.map(i => i.id).includes(id));
  //     if (invalidStepIds.length) {
  //       throw new Error(`Invalid Folder are ${invalidStepIds}`);
  //     }

  //     let updateSteps = []
  //     for (let step of steps) {
  //       updateSteps.push(new StepsTable().bind({
  //         ...step,
  //         is_active: false,
  //         is_deleted: true,
  //         updated_by: req?.user?.id,
  //       }));
  //     }
  //     const deletedStepNames = steps.map(i => i.step_name);
  //     await this.stepsTableDbService.saveMultiple(updateSteps)
  //     let audit_message = await this.i18n.handleAudit(
  //       {
  //         actions: "steps_bulk_delete",
  //         step_names:deletedStepNames 
  //       }, "en"
  //     )
  //       // const action = `<b>${deletedStepNames} steps deleted</b>`;
  //     this.eventEmitter.emit("event.data.audit", {
  //       action: audit_message["message"],
  //       created_by: req?.user?.id,
  //       audit_type: AuditType.STEP,
  //       color_code:audit_message["color_code"]
  //     });
  //     return res.status(200).send(
  //       this.i18n.handleSuccess({ actions: "deleted", source: "Steps" }, "en")
  //     );
  //   } catch (e) {
  //     return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  //   }
  // }


  async updateStep(req, res) {
    try {
      const { body } = req
      const step = await this.stepsTableDbService.findOne({ where: { id: req?.params?.id, is_active: true, is_deleted: false },relations:["accounts"] })
      if (!step) {
        throw new CustomError({ code: 11002, source: "step" })
      }

      // if (body?.step_name) {
      //   const checkStepName = await this.stepsTableDbService.findOne({ where: { step_name: body?.step_name, id: Not(req?.params?.id), department: { id: body?.department }, is_active: true, is_deleted: false } })
      //   if (checkStepName) {
      //     throw new CustomError({ code: 11015, source: body?.step_name })
      //   }
      // }

      const existingUserIds = step?.accounts?.map((acc) => acc.id);
      
      const incomingUserIds = body?.users
      
      const usersBeingRemoved = existingUserIds.filter(id => !incomingUserIds.includes(id));

      const usersWithTasks = await this.taskTableDbService.find({
        where: {
          assigned_to: In(usersBeingRemoved),
          is_active: true, is_deleted:false,
          step:{id:req?.params.id}
        },
      });
          
      if (usersWithTasks.length > 0) {
        throw new CustomError({
          code: 110057,
        });
      }

      let stepBind = await new StepsTable().bind({
        ...body,
        id: req?.params.id,
        createdBy: req?.user?.id,
        accounts:body?.users.map((d) => {
          return new Account().bind({ id: d });
        }),
      });
      const updatedStep = await this.stepsTableDbService.save(stepBind);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess({ actions: "update", source: 'Step' }, "en", {
            id: updatedStep?.id,
          })
        );
    }
    catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"))
    }
  }

}

