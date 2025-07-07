import { Injectable } from "@nestjs/common";
import { I18nContext, I18nService } from "nestjs-i18n";
import { LoggerService } from "../logger/logger.service";

@Injectable()
export class I18nIdmsService {
  constructor(
    private readonly i18nService: I18nService,
    private readonly loggerService: LoggerService
  ) {}

  getMessage(value: string, lang?: string, arg?: any): string {
    return this.i18nService.t(value, {
      lang: lang ? lang : I18nContext.current().lang,
      args: arg,
    });
  }

  handleSuccess(value: any, lang?: string, data?: any) {
    let responseMessage = {};
    responseMessage['status'] = 'success';
    responseMessage['message'] = this.i18nService.t(`res.success.${value?.actions}`, {
      lang: lang ? lang : 'en',
      args: value,
    });
    responseMessage['data'] = data;
    this.loggerService.log(responseMessage);
    delete responseMessage['timestamp'];
    delete responseMessage['level'];
    return responseMessage;
  }

  handleError(value: any, lang?: string) {
    let responseMessage = {};
    responseMessage['status'] = 'failed';
    if(typeof value === 'string'){
      responseMessage['message'] = value;
    } else {
      let i18n_message = this.i18nService.t(`res.errors.${value?.code}`, {
        lang: lang ? lang : 'en',
        args: value,
      });
      responseMessage["code"] = value?.code;
      responseMessage['message'] = i18n_message ? i18n_message : '';
      responseMessage['error'] = value?.error;
    }
    
    
    this.loggerService.error(responseMessage);
    delete responseMessage['timestamp'];
    delete responseMessage['level'];
    return responseMessage;
  }

  handleNotify(value: any, lang?: string, data?: any) {
    let responseMessage = this.i18nService.t(`res.notify.${value?.actions}`, {
      lang: lang ? lang : 'en',
      args: value,
    });
    this.loggerService.log(responseMessage);
    delete responseMessage['timestamp'];
    delete responseMessage['level'];
    return responseMessage;
  }

  handleAudit(value: any, lang?: string, data?: any) {
    let responseMessage = this.i18nService.t(`res.audit.${value?.actions}`, {
      lang: lang ? lang : 'en',
      args: value,
    });
    this.loggerService.log(responseMessage);
    delete responseMessage['timestamp'];
    delete responseMessage['level'];
    return responseMessage;
  }

}

export class CustomError extends Error {
  constructor(public readonly message: any) {
    let errmessage=""
    super(errmessage);
    Object.setPrototypeOf(this, CustomError.prototype);
  }
}