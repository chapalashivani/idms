import { Module } from "@nestjs/common";
import { StepsService } from "./steps.service";
import { StepsController } from "./steps.controller";
import { DbServicesModule } from "src/common/db-services/db-service.module";
import { I18nIdmsModule } from "../i18n/i18nIdms.module";

@Module({
  imports: [DbServicesModule, I18nIdmsModule],
  controllers: [StepsController],
  providers: [StepsService],
})
export class StepsModule {}
