import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { DashboardDbService } from "src/common/db-services/dashboard.db-service";
import { DashboardDTO } from "./dto/dashboard.dto";
import { startOfDay, endOfDay } from "date-fns";
import { FileProcessingInfoDbService } from "src/common/db-services/file-processing-info.db-service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { ExceptionDbService } from "src/common/db-services/exception.db-service";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper, FilterMapperRaw } from "src/utility/filter.mapper";
import { Between, In } from "typeorm";
import { formatDate } from "src/utility/constants.utils";
import { xlsxExport } from "src/utility/xlsx.report";
import { generatePDF } from "src/utility/pdfGenerator";
import { ExceptionType } from "src/common/entities/exception.entity";

@Injectable()
export class DashboardService {
  constructor(
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService,
    private readonly dashboardDbService: DashboardDbService,
    private readonly exceptionDbService: ExceptionDbService
  ) {}

  async documentStatus(req, res, body: DashboardDTO): Promise<any> {
    try {
      const data = await this.dashboardDbService.documentStatus(
        startOfDay(new Date(body.start_date)),
        endOfDay(new Date(body.end_date))
      );
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Document status" },
            "en",
            data
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async documentStats(req, res, body: DashboardDTO): Promise<any> {
    try {
      const startDate = startOfDay(new Date(body.start_date));
      const endDate = endOfDay(new Date(body.end_date));    
      const documentsProcessed = await this.dashboardDbService.getGroupedReport(
        startDate,
        endDate,
        true
      );
      const documentsUploaded = await this.dashboardDbService.getGroupedReport(
        startDate,
        endDate,
      );

      const mailDocumentsProcessed = await this.dashboardDbService.getGroupedReportMail(
        startDate,
        endDate,
        true
      );

      const mailDocumentsUploaded = await this.dashboardDbService.getGroupedReportMail(
        startDate,
        endDate,
      )

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Document Stats" },
            "en",
            { documentsProcessed, documentsUploaded, mailDocumentsProcessed, mailDocumentsUploaded }
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async exceptionList(req, res, param: SearchInputDto, body): Promise<any> {
    try {
      const pagination = PaginationMapper(param);
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "document_name,task_id";
      if (filter_input?.task) {
        filter_input.task = { id: filter_input.task };
      }
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(
          startOfDay(new Date(filter_input.start_date)),
          endOfDay(new Date(filter_input.end_date))
        );
        delete filter_input.start_date;
        delete filter_input.end_date;
      }
      if (filter_input?.assigned_to) {
        filter_input.assignedToId = filter_input.assigned_to;
        delete filter_input.assigned_to;
      }
      if (filter_input?.issue_type) {
        filter_input.issue_type = In(filter_input.issue_type)
      }
      const filters = FilterMapperRaw(filter_input, param);

      const [data, total] = await this.exceptionDbService.findAndCount({
        pagination,
        filters,
        order,
        search: param.search,
      });

      const send_data = { data, total, pagination };
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Exception" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async taskUserDashboardCount(
    req,
    res,
    body: { start_date?: string; end_date?: string }
  ): Promise<any> {
    const userId = req?.user?.id;
    const { start_date, end_date } = body;

    try {
      const stats = await this.dashboardDbService.getUserTaskStats(
        userId,
        start_date,
        end_date
      );

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "User Task Stats" },
            "en",
            stats
          )
        );
    } catch (e) {
      return res
        .status(400)
        .send(
          this.i18n.handleError(e?.message || "Failed to fetch counts", "en")
        );
    }
  }


  async completedVsBreachedTasksByDivision(
    req,
    res,
    param
  ): Promise<any>{

    const { start_date, end_date,priority } = param;
    const startDate = start_date ? startOfDay(new Date(start_date)) : null;
    const endDate = end_date ? endOfDay(new Date(end_date)) : null;

    try{
      const stats = await this.dashboardDbService.completedVsBreachedTasksByDivision(startDate,endDate,priority);
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: 'retrived', source: 'Division wise tasks within due date vs breached due date'},
          'en',
          stats
        )
      );

    }catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, 'en'));
    }

  }

  async completedVsBreachedTasks(
    req,
    res,
    param
  ): Promise<any>{

    const { start_date, end_date,priority } = param;
    const startDate = start_date ? startOfDay(new Date(start_date)) : null;
    const endDate = end_date ? endOfDay(new Date(end_date)) : null;

    try{
      const stats = await this.dashboardDbService.completedVsBreachedTasks(startDate,endDate,priority);
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: 'retrived', source: 'Tasks within due date vs breached due date'},
          'en',
          stats
        )
      )
    }
    catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
   }

  async divisionWiseSummary(req, res, body: any,param): Promise<any> {
    const filter_input = body?.filter ? { ...body.filter } : {};
    
    const startDate = filter_input.start_date ? startOfDay(new Date(filter_input.start_date)) : null;
    const endDate = filter_input.end_date ? endOfDay(new Date(filter_input.end_date)) : null;

    const page = parseInt(param?.page) || 1;
    const limit = parseInt(param?.per_page) || 10;
    const offset = (page - 1) * limit;
    
    try {
      const data = await this.dashboardDbService.divisionWiseSummary(
        filter_input,limit,
        offset,startDate,endDate
      );
  
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Division wise task status" },
            "en",
            data
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async taskAnalysisCounts(
    req,
    res,
    body: { start_date?: string, end_date?: string, priority?: string }
  ): Promise<any>{
    
    const userId = req?.user?.id;
    const { start_date, end_date, priority } = body;

    try{

      const stats = await this.dashboardDbService.getTaskAnalysisReport(userId, start_date, end_date, priority);

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: 'retrived', source: 'User Task Stats' },
          'en',
          stats
        )
      );

    }catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message || 'Failed to fetch counts', 'en'));
    }

  }

  async exceptionReport(res, req, param, body): Promise<any> {
    try {
      const user = req?.user;
      const order = OrderMapper(param);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "document_name,task_id";
      if (filter_input?.task) {
        filter_input.task = {
          id: filter_input?.task,
        };
      }
      if (filter_input?.start_date && filter_input?.end_date) {
        filter_input.created_at = Between(
          startOfDay(new Date(filter_input?.start_date)),
          endOfDay(new Date(filter_input?.end_date))
        );

        delete filter_input.start_date
        delete filter_input.end_date
      }
      if (filter_input?.assigned_to) {
        filter_input.assignedToId = filter_input.assigned_to;
        delete filter_input.assigned_to;
      }
      if (filter_input?.issue_type) {
        filter_input.issue_type = In(filter_input.issue_type)
      }
      filter_input.is_active = true;
      filter_input.is_deleted = false;
      const filters = FilterMapperRaw(filter_input, param);
      const searchFilter: any = {
        filters,
        search: param?.search,
      };

      const data =
        await this.exceptionDbService.findWithOutPagination(searchFilter);
      if (!data || data.length === 0) {
        throw new Error("No tasks found");
      }

      const formatType = body.format?.toLowerCase() || "csv";
      const currentDate = new Date().toISOString().split("T")[0];
      const headerRow = [
        "Exception Id",
        "Document Name",
        "Assigned To",
        "Issue Type",
        "Deadline Missed",
        "Current Status",
        "Time Delayed",
      ];

      const exceptionData = data.map((record) => [
        (record.type === ExceptionType.TASK ? record.task_id : record.doc_id) || "",
        record.document_name || "-",
        record.assigned_to || "-",
        (record.issue_type 
          ? record.issue_type
              .replace(/_/g, " ")
              .replace(/\b\w/g, char => char.toUpperCase())
          : "-"),
        record.is_deadline_missed ? "Yes" : "No",
        record.status || "-",
        record.duration || "-",
      ]);
      const unixTime = Math.floor(new Date().getTime() / 1000);
      if (body.format === "csv") {
        const filename = `exception_list_${currentDate}_${unixTime}.xlsx`;

        const csvBuffer = await xlsxExport(
          exceptionData,
          headerRow,
          "Exception Report"
        );
        return { stream: Buffer.from(csvBuffer), filename };
      } else if (body.format === "pdf") {
        const pdfResult = await generatePDF(
          "task-report",
          "Exception Report",
          headerRow,
          exceptionData,
          "A4"
        );
        return {
          stream: Buffer.from(pdfResult),
          filename: `exception_list_${currentDate}_${unixTime}.pdf`,
        };
      }
   

  } 
  catch (e) {
    return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  }
}

  async taskStatusBreakdown(req, res): Promise < any > {
    try{

      const userId = req?.user?.id;
      const { start_date, end_date } = req?.body;

      const stats = await this.dashboardDbService.getTaskStatusBreakdown(userId, start_date, end_date);

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: 'retrived', source: 'User Task status breakdown' },
          'en',
          {
            ...stats,
          }
        )
      )


    }catch(e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async stepWiseTaskStatus(req, res, body: any,param): Promise<any> {
    const filter_input = body?.filter ? { ...body.filter } : {};
    const page = parseInt(param?.page) || 1;
    const limit = parseInt(param?.per_page) || 10;
    const offset = (page - 1) * limit;
    const startDate = filter_input.start_date ? startOfDay(new Date(filter_input.start_date)) : null;
    const endDate = filter_input.end_date ? endOfDay(new Date(filter_input.end_date)) : null;
    const division=filter_input.division
  
    try {
      const data = await this.dashboardDbService.stepWiseTaskStatus(
        startDate,endDate,division,limit,
        offset
      );
  
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Departement wise task table Step breakdown" },
            "en",
            data
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }


  async exportStepBreakdown(req,res,body,param){
    try{
      const user=req?.user
      const filter_input = body?.filter ? { ...body.filter } : {};
      const startDate = filter_input.start_date ? startOfDay(new Date(filter_input.start_date)) : null;
      const endDate = filter_input.end_date ? endOfDay(new Date(filter_input.end_date)) : null;
      const division=filter_input.division
  
      const data =
        await this.dashboardDbService.stepWiseTaskStatusWithoutPagination(startDate,endDate,division);
        
      if (!data || data.length === 0) {
        throw new Error("No tasks found");
      }
      const currentDate = new Date().toISOString().split("T")[0];
      const headerRow = [
        "Step Name",
        "Total Tasks",
        "Completed Tasks",
        "Inprogress",
        "Overdue"
      ];

      const stepWiseData = data.map((record) => [
        record.step_name || "",
        record.total_tasks || "",
        record.completed || "",
        record.in_progress ||"",
        record.overdue || ""
      ]);
      const unixTime = Math.floor(new Date().getTime() / 1000);
      if (body.format === "csv") {
        const filename = `step_breakdown_${currentDate}_${unixTime}.xlsx`;

        const csvBuffer = await xlsxExport(
          stepWiseData,
          headerRow,
          "Step Breakdown Report"
        );
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Content-Type", "text/csv");
        return res.send(Buffer.from(csvBuffer));
      } else if (body.format === "pdf") {
        const pdfResult = await generatePDF(
          "task-report",
          "Step Breakdown Report",
          headerRow,
          stepWiseData,
          "A4"
        );
        const filename = `step_breakdown_${currentDate}_${unixTime}.pdf`;
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Content-Type", "application/pdf");
        return res.send(Buffer.from(pdfResult));
      }
    }
    catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

}
