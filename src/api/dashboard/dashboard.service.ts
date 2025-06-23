import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { DashboardDbService } from "src/common/db-services/dashboard.db-service";
import { DashboardDTO } from "./dto/dashboard.dto";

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
        body.start_date,
        body.end_date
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
}
