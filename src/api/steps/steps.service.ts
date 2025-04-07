import { Injectable } from "@nestjs/common";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { StepsTableDbService } from "src/common/db-services/steps.db-service";
import { CreateStepDto, DeleteStepDto } from "./dto/steps.dto";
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

@Injectable()
export class StepsService {
  constructor(
    private readonly stepsTableDbService: StepsTableDbService,
    private readonly departmentDbService: DepartmentDbService,
    private readonly i18n: I18nIdmsService,
    private eventEmitter: EventEmitter2,
  ) {}

  // Create step
  async createStep(req, res, body: CreateStepDto) {
    try {
      const department = await this.departmentDbService.findOne({
        where: { id: body.department },
      });

      if (!department) {
        throw new CustomError({
          code: 11002,
          source: "Department",
          message: "Department does not exist",
        });
      }

      const validate = await this.stepsTableDbService.findOne({
        where: {
          step_name: body.step_name,
          department: { id: body.department },
        },
        relations: ["department"],
      });

      if (validate) {
        if (validate.is_deleted) {
          validate.is_deleted = false;
          validate.department = body.department;
          validate.created_at = new Date();
          (validate.created_by = req?.user?.id),
            await this.stepsTableDbService.save(validate);
          return res.status(200).send(
            this.i18n.handleSuccess(
              {
                actions: "create",
                source: "Step",
              },
              "en",
              {
                message: "Step created successfully",
              }
            )
          );
        }
        throw new CustomError({
          code: 11015,
          source: "Step",
          message: "Step name already exists",
        });
      }
      const stepBind = new StepsTable().bind({
        ...body,
        created_by: req?.user?.id,
        due_time: 1,
      });
      
      const createStep = await this.stepsTableDbService.save(stepBind);

      const action = `<b>New step ${createStep?.step_name} created</b> in <b>${department?.department_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: action,
        created_by: req?.user?.id,
        audit_type: AuditType.STEP,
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
  async getStepList(req, res, param: SearchInputDto, body: any) {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.is_deleted = false;
      filter_input.search_by = "step_name";
      if (filter_input.department) {
        filter_input["department"] = {
          id: filter_input.department,
        };
      }
      const filters = FilterMapper(filter_input, param);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["department"],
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
  async getStep(req, res, param: string) {
    try {
      console.log("param", param)
      const findStep = await this.stepsTableDbService.findOne({
        where: {
          id: param,
        },
        relations: ["department"]
      });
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
  async deleteStep(req, res, body: DeleteStepDto) {
    try {
      const deleteId = body.step_id;
      const step = await this.stepsTableDbService.findOne({
        where: {
          id: deleteId,
        },
      });

      const updateData = new StepsTable().bind({
        ...step,
        is_deleted: true,
        deleted_by: req?.user?.id,
        deleted_at: new Date()
      });
      const result = await this.stepsTableDbService.save(updateData);
      const action = `<b>Step deleted: ${result?.step_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: action,
        created_by: req?.user?.id,
        audit_type: AuditType.STEP,
      });
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "delete", source: "Step" }, "en", {
          message: "Step deleted successfully",
          id: result.id,
        })
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
  // Delete all steps
  async deleteAllSteps(req, res) {
    try {
      const steps = await this.stepsTableDbService.find({});
      const updatedData = steps.map((record: StepsTable) => ({
        ...record,
        is_deleted: true,
        deleted_at: new Date(),
        deleted_by: req?.user?.id,
      }));

      await this.stepsTableDbService.saveMultiple(updatedData);
      const action = `<b>All steps deleted</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action: action,
        created_by: req?.user?.id,
        audit_type: AuditType.STEP,
      });
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "delete", source: "Step" }, "en", {
          message: "All steps deleted successfully",
        })
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }
}
