"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfiggService = void 0;
const common_1 = require("@nestjs/common");
const fs = require("fs");
const path = require("path");
let ConfiggService = class ConfiggService {
    constructor() {
        this.loadData();
    }
    async loadData() {
        const configPath = path.join(process.cwd(), 'src', 'api', 'config', 'config.json');
        const fileData = await fs.promises.readFile(configPath, 'utf-8');
        this.documentConfigurations = JSON.parse(fileData);
    }
    getCollectionName(docName) {
        try {
            for (const key in this.documentConfigurations) {
                if (key === docName) {
                    return this.documentConfigurations[key].nosql_collection_name;
                }
            }
        }
        catch (error) {
            console.log(error.message);
        }
    }
};
exports.ConfiggService = ConfiggService;
exports.ConfiggService = ConfiggService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], ConfiggService);
//# sourceMappingURL=config.service.js.map