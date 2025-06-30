import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { DashboardDbService } from "src/common/db-services/dashboard.db-service";
import { DashboardDTO } from "./dto/dashboard.dto";
import { startOfDay, endOfDay } from 'date-fns';
@Injectable()
export class DashboardService {
  constructor(
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService,
    private readonly dashboardDbService: DashboardDbService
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
        false 
      );
  
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Document Stats" },
            "en",
           {documentsProcessed,documentsUploaded}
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
  ): Promise<any>{

    const userId = req?.user?.id;
    const { start_date, end_date } = body;

    try{

      const stats = await this.dashboardDbService.getUserTaskStats(userId, start_date, end_date);

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: 'retrieved', source: 'User Task Stats' },
          'en',
          stats
        )
      );

    }catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message || 'Failed to fetch counts', 'en'));
    }

  }

  async completedVsBreachedTasksByDivision(
    req,
    res,
    param
  ): Promise<any>{

    const { start_date, end_date,priority } = param;
    const startDate = start_date ? startOfDay(new Date(start_date)) : undefined;
    const endDate = end_date ? endOfDay(new Date(end_date)) : undefined;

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
    const startDate = start_date ? startOfDay(new Date(start_date)) : undefined;
    const endDate = end_date ? endOfDay(new Date(end_date)) : undefined;

    try{
      const stats = await this.dashboardDbService.completedVsBreachedTasks(startDate,endDate,priority);
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: 'retrived', source: 'Tasks within due date vs breached due date'},
          'en',
          stats
        )
      );

    }catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, 'en'));
    }

  }

}
