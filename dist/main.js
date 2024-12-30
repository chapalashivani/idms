"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const config_1 = require("@nestjs/config");
const common_1 = require("@nestjs/common");
const express = require("express");
const path = require("path");
const cors = require("cors");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configService = app.get(config_1.ConfigService);
    const port = configService.get('BACKEND_PORT') || 3000;
    const frontendUrl = configService.get('REACT_APP_FRONTEND_URL');
    app.setGlobalPrefix("api");
    console.log("fail path", path.join(__dirname, '..', '..', '..'));
    console.log("fail path1", path.join(__dirname, '..', '..'));
    console.log("fail path2", path.join(__dirname, '..', 'IDMS'));
    console.log("fail path5", path.join(__dirname, '..', '..', '..', '..', '..'));
    console.log("fail path6", path.join(__dirname, '..', '..', '..', '..', 'IDMS'));
    app.use('/api/assets', cors({
        origin: '*',
        methods: ['GET', 'HEAD', 'OPTIONS'],
        credentials: true,
    }), express.static(path.join(__dirname, '..', 'IDMS')));
    app.enableCors();
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: false }
    }));
    await app.listen(port);
    console.log(`IDMS Backend application is running on : ${await app.getUrl()}`);
}
bootstrap();
//# sourceMappingURL=main.js.map