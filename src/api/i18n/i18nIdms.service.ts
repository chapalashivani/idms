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
}