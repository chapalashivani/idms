import { I18nService } from "nestjs-i18n";
export declare class I18nIdmsService {
    private readonly i18nService;
    constructor(i18nService: I18nService);
    getMessage(value: string, lang?: string, arg?: any): string;
    handleSuccess(value: any, lang?: string, data?: any): {};
    handleError(value: any, lang?: string): {};
}
export declare class CustomError extends Error {
    readonly message: any;
    constructor(message: any);
}
