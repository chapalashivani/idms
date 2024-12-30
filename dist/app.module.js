"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const i18nIdms_module_1 = require("./api/i18n/i18nIdms.module");
const api_module_1 = require("./api/api.module");
const nestjs_i18n_1 = require("nestjs-i18n");
const path = require("path");
const event_emitter_1 = require("@nestjs/event-emitter");
const configService_config_1 = require("./config/configService.config");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                inject: [config_1.ConfigService],
                useFactory: (configService) => ({
                    type: 'mysql',
                    host: configService.get('MYSQL_DB_HOST'),
                    port: configService.get('MYSQL_DB_PORT'),
                    username: configService.get('MYSQL_DB_USERNAME'),
                    password: configService.get('MYSQL_DB_PASSWORD'),
                    database: configService.get('MYSQL_DB_NAME'),
                    entities: [__dirname + '/**/*.entity{.ts,.js}'],
                    synchronize: true,
                }),
            }),
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                load: [configService_config_1.default],
            }),
            nestjs_i18n_1.I18nModule.forRoot({
                fallbackLanguage: "en",
                loaderOptions: {
                    path: path.join(__dirname, "/i18n/"),
                    watch: true,
                },
                resolvers: [
                    { use: nestjs_i18n_1.QueryResolver, options: ["lang"] },
                    nestjs_i18n_1.AcceptLanguageResolver,
                    new nestjs_i18n_1.HeaderResolver(["x-lang"]),
                ],
            }),
            api_module_1.ApiModule,
            i18nIdms_module_1.I18nIdmsModule,
            event_emitter_1.EventEmitterModule.forRoot(),
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
        exports: [i18nIdms_module_1.I18nIdmsModule]
    })
], AppModule);
//# sourceMappingURL=app.module.js.map