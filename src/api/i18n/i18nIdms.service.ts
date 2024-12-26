import { Injectable } from "@nestjs/common";
import { I18nContext, I18nService } from "nestjs-i18n";

@Injectable()
export class I18nIdmsService {
  constructor(private readonly i18nService: I18nService) {}

  getMessage(value: string, lang?: string, arg?: any): string {
    return this.i18nService.t(value, {
      lang: lang ? lang : I18nContext.current().lang,
      args: arg,
    });
  }

  handleSuccess(value: string, lang?: string, arg?: any, data?: any,extra_data?:any) {
    let responseMessage = {};
    responseMessage['status'] = 'success';
    responseMessage['message'] = this.i18nService.t(`res.success.${value}`, {
      lang: lang ? lang : 'en',
      args: arg,
    });
    responseMessage['data'] = data;
    if(extra_data) {
      Object.entries(extra_data).forEach(([key, value]) => {
        responseMessage[key]=value;
    });
    }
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
    }
    
    
    // this.loggerService.error(responseMessage["error"], responseMessage["code"]);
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