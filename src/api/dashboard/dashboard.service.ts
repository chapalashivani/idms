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

  async divisionWiseSummary(req, res, body: any,param): Promise<any> {
    const filter_input = body?.filter ? { ...body.filter } : {};
    const page = parseInt(param?.page) || 1;
    const limit = parseInt(param?.limit) || 10;
    const offset = (page - 1) * limit;
    
    try {
      const data = await this.dashboardDbService.divisionWiseSummary(
        filter_input,limit,
        offset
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

}
