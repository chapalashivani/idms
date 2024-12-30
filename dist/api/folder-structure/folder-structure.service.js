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
exports.FolderStructureService = void 0;
const common_1 = require("@nestjs/common");
const folder_structure_entity_1 = require("../../common/entities/folder-structure.entity");
const i18nIdms_service_1 = require("../i18n/i18nIdms.service");
const department_db_service_1 = require("../../common/db-services/department.db-service");
const folder_structure_db_service_1 = require("../../common/db-services/folder-structure.db-service");
const pagination_mapper_1 = require("../../utility/search/pagination.mapper");
const order_mapper_1 = require("../../utility/search/order.mapper");
const filter_mapper_1 = require("../../utility/filter.mapper");
const class_transformer_1 = require("class-transformer");
const pagination_response_1 = require("../../utility/search/pagination.response");
const department_entity_1 = require("../../common/entities/department.entity");
const folder_structure_types_1 = require("./types/folder-structure.types");
let FolderStructureService = class FolderStructureService {
    constructor(folderStructureDbService, departmentDbService, i18n) {
        this.folderStructureDbService = folderStructureDbService;
        this.departmentDbService = departmentDbService;
        this.i18n = i18n;
    }
    async createFolderStructure(req, res) {
        try {
            const { body } = req;
            const created_by = req?.user?.id;
            const { department, folderTreeData } = body;
            if (!folderTreeData || typeof folderTreeData !== "object") {
                throw new i18nIdms_service_1.CustomError({ code: 11009 });
            }
            const departmentEntity = await this.departmentDbService.findOne({
                where: { id: department, is_active: true, is_deleted: false },
            });
            if (!departmentEntity) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: 'Department' });
            }
            const createRecursive = async (folderData, parent = null) => {
                const folder = new folder_structure_entity_1.FolderStructure().bind({
                    folder_name: folderData.name,
                    parent: parent,
                    is_root: parent === null,
                    department: new department_entity_1.Department().bind({ id: department }),
                    sub_folder_count: folderData.children && folderData.children.length ? folderData.children.length : null,
                    created_by: created_by,
                });
                const savedFolder = await this.folderStructureDbService.save(folder);
                if (folderData.children && folderData.children.length > 0) {
                    for (const child of folderData.children) {
                        await createRecursive(child, savedFolder);
                    }
                }
                return savedFolder;
            };
            const folder = await createRecursive(folderTreeData);
            return res.status(200).send(this.i18n.handleSuccess({ actions: 'create', source: 'Folder Structure' }, 'en', folder));
        }
        catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }
    async updateFolderStructure(req, res) {
        try {
            const findFolder = await this.folderStructureDbService.findOne({ where: { id: req?.params.id, is_deleted: false, is_root: true }, relations: ['created_by', 'department'], depth: 2 });
            if (!findFolder) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Folder Structure" });
            }
        }
        catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }
    async getFolderStructure(req, res) {
        try {
            const findFolder = await this.folderStructureDbService.findOne({ where: { id: req?.params.id, is_deleted: false }, relations: ['created_by', 'department'], depth: 2 });
            if (!findFolder) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Folder Structure" });
            }
            return res.status(200).send(this.i18n.handleSuccess({ actions: 'retrived', source: 'Folder Structure' }, 'en', findFolder));
        }
        catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }
    async listFolderStructures(req, res) {
        try {
            const { param, body } = req;
            const pagination = (0, pagination_mapper_1.PaginationMapper)(param);
            const order = (0, order_mapper_1.OrderMapper)(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "version";
            const filters = (0, filter_mapper_1.FilterMapper)(filter_input, param);
            const rootFolderFilter = { ...filters, is_root: true, is_deleted: false };
            const { skip, take } = pagination;
            const searchFilter = {
                where: rootFolderFilter,
                skip,
                take,
                order,
                relations: ["created_by", "department"],
            };
            const [data, total] = await this.folderStructureDbService.findAndCount(searchFilter);
            const transformedData = (0, class_transformer_1.plainToClass)(folder_structure_types_1.FolderStructureListResponseDTO, data, {
                excludeExtraneousValues: true,
            });
            const send_data = { data: transformedData, total, pagination };
            return res
                .status(200)
                .send(this.i18n.handleSuccess({ actions: "retrived", source: "Folder Structure" }, "en", (0, pagination_response_1.PaginationResponse)(send_data)));
        }
        catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }
    async deleteFolderStructure(req, res) {
        try {
            const created_by = req?.user?.id;
            const findFolder = await this.folderStructureDbService.findOne({
                where: {
                    id: req?.params.id,
                    is_deleted: false,
                    is_root: true
                },
                relations: ['created_by', 'department']
            });
            if (!findFolder) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Folder Structure" });
            }
            if (findFolder.is_active) {
                throw new i18nIdms_service_1.CustomError({ code: 110010 });
            }
            const folderBinded = new folder_structure_entity_1.FolderStructure().bind({
                id: req?.params.id,
                is_deleted: 0,
                deleted_at: new Date(),
                deleted_by: created_by
            });
            const deletedFolder = await this.folderStructureDbService.save(folderBinded);
            return res.status(200).send(this.i18n.handleSuccess({ actions: 'retrieve', source: 'Folder Structure' }, 'en', { id: deletedFolder?.id }));
        }
        catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }
    async activeInactive(req, res) {
        try {
            const created_by = req?.user?.id;
            const { body } = req;
            const findFolder = await this.folderStructureDbService.findOne({ where: { id: body.id, is_deleted: false, is_root: true }, relations: ['created_by', 'department'], depth: 2 });
            if (!findFolder) {
                throw new i18nIdms_service_1.CustomError({ code: 11002, source: "Folder Structure" });
            }
            const folderBinded = new folder_structure_entity_1.FolderStructure().bind({
                id: body?.id,
                is_active: body?.is_active,
                updated_by: created_by
            });
            await this.folderStructureDbService.save(folderBinded);
            return res.status(200).send(this.i18n.handleSuccess({ actions: 'update', source: 'Folder Structure' }, 'en', { id: body.id }));
        }
        catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }
};
exports.FolderStructureService = FolderStructureService;
exports.FolderStructureService = FolderStructureService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [folder_structure_db_service_1.FolderStructureDbService,
        department_db_service_1.DepartmentDbService,
        i18nIdms_service_1.I18nIdmsService])
], FolderStructureService);
//# sourceMappingURL=folder-structure.service.js.map