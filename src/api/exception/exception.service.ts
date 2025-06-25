import { Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { ExceptionDbService } from "src/common/db-services/exception.db-service";
import { ExceptionTable } from "src/common/entities/exception.entity";

@Injectable()
export class ExceptionService {
  constructor(
    private eventEmitter: EventEmitter2,
    private readonly i18n: I18nIdmsService,
    private exceptionDbService: ExceptionDbService
  ) {}
  onModuleInit(): any {
    this.eventEmitter.on("event.data.exception", this.create.bind(this));
  }

  async create(data: ExceptionDbService): Promise<any> {
    try {
      let exception = await new ExceptionTable().bind({
        ...data,
      });
      console.log("Creating exception with data:", exception);
      await this.exceptionDbService.save(exception);
    } catch (error) {
      console.log("can not create exception", error);
    }
  }
}
