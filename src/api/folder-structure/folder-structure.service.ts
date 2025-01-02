import { Injectable } from "@nestjs/common";
import { FolderStructure } from "src/common/entities/folder-structure.entity";
import { FolderStructureDTO } from "./dto/folder-structure.dto";
import { CustomError, I18nIdmsService } from "../i18n/i18nIdms.service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { FolderStructureDbService } from "src/common/db-services/folder-structure.db-service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToClass, plainToInstance } from "class-transformer";
import { PaginationResponse } from "src/utility/search/pagination.response";
import { Department } from "src/common/entities/department.entity";
import { FolderStructureListResponseDTO } from "./types/folder-structure.types";
import { In } from "typeorm";
import { filter } from "rxjs";



@Injectable()
export class FolderStructureService {

    constructor(
        private readonly folderStructureDbService: FolderStructureDbService,
        private readonly departmentDbService: DepartmentDbService,
        private readonly i18n: I18nIdmsService,
    ) { }


    async createFolderStructure(req, res): Promise<any> {
        
        try {
            const{body}=req;
            const created_by = req?.user?.id
            const { department, folderTreeData, version } = body;
            let setActive = false;

            if (!folderTreeData || typeof folderTreeData !== "object") {
                throw new CustomError({ code: 11009 })
            }

            const departmentEntity = await this.departmentDbService.findOne({
                where: { id: department,is_active:true, is_deleted: false  },
            });
            if (!departmentEntity) {
                throw new CustomError({ code: 11002, source: 'Department' })
            }

            const existingFolderStructureSameVersion = await this.folderStructureDbService.findOne({
                where: { version: version, is_root: true, is_deleted: false, department: { id: department } }
            });
            if(existingFolderStructureSameVersion){
                throw new Error(`Version name already exists under this department. Try new version name.`)
            }

            const existingActiveFolderStructure = await this.folderStructureDbService.findOne({
                where: { is_root: true, is_active: true, department: { id: department } }
            });
            if(!existingActiveFolderStructure){
                setActive = !setActive;
            }

            const createRecursive = async (folderData: any, parent: FolderStructure | null = null) => {
                const fieldName = folderData.folder_name
                    .toLowerCase() // Convert to lowercase
                    .replace(/\s+/g, '_');

                const folderPath = parent 
                ? `${parent.folder_path}/${folderData.folder_name}` // Append to parent's path
                : folderData.folder_name; // Root folder path is its own name
        
                const folder = new FolderStructure().bind({
                    version: version,
                    folder_name: folderData.folder_name,
                    field_name: fieldName,
                    folder_path: folderPath,
                    parent: parent, // Parent entity
                    is_root: parent === null, // Root folder if no parent
                    department: new Department().bind({id:department}),
                    sub_folder_count: folderData.sub_folder && folderData.sub_folder.length ? folderData.sub_folder.length : null,
                    created_by: created_by,
                    is_active: setActive,
                    is_multiple: folderData.is_multiple
                });

                const savedFolder = await this.folderStructureDbService.save(folder);

                if (folderData.sub_folder && folderData.sub_folder.length > 0) {
                    for (const child of folderData.sub_folder) {
                        await createRecursive(child, savedFolder);
                    }
                }
                return savedFolder;
            };

            const folder = await createRecursive(folderTreeData);
            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'create', source: 'Folder Structure' },
                    'en',
                    folder
                )
            );
        } catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }

    async updateFolderStructure(req, res): Promise<any> {
        try {
            const findFolder = await this.folderStructureDbService.findOne({ where: { id: req?.params.id,is_deleted:false,is_root:true }, relations: ['created_by','department'], depth: 2 });
            if (!findFolder) {
                throw new CustomError({ code: 11002, source: "Folder Structure" });
            }
        } catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }

    async getFolderStructure(req, res): Promise<FolderStructure> {
        try {
            const findFolderStructure = await this.folderStructureDbService.findOne({ where: { id: req?.params.id,is_deleted:false  }, relations: ['created_by','department'], depth: 2 });
            if (!findFolderStructure) {
                throw new CustomError({ code: 11002, source: "Folder Structure" });
            }
            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'retrived', source: 'Folder Structure' },
                    'en',
                    findFolderStructure
                )
            );
        } catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }

    async getFolderStructureByDepartment( req, res ):Promise<FolderStructure>{
        try{

            const findFolderStructure = await this.folderStructureDbService.findOne({ where: { department: { id: req?.params.id }, is_active: true, is_root: true }, relations: [ 'created_by', 'department' ], depth: 2 });
            if(!findFolderStructure){
                throw new CustomError({ code: 11002, source: 'Folder Structure' });
            }
            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'retrived', source: 'Folder Structure' },
                    'en',
                    findFolderStructure
                )
            );

        }catch(error){
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'))
        }
    }

    async listFolderStructures(req, res) {
        try {
            const {param,body}=req;
            const pagination = PaginationMapper(param);
            const order = OrderMapper(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "version";
            filter_input.is_root = true;
            filter_input.is_deleted = false;
            if(filter_input?.department) {
                filter_input.department = {
                    id:In(filter_input.department)
                }
            }
            
            const filters = FilterMapper(filter_input, param);
            // const rootFolderFilter = { ...filters, is_root: true,is_deleted: false };
            const { skip, take } = pagination;
            const searchFilter: any = {
                where:filters,
                skip,
                take,
                order,
                relations: ["created_by", "department"],
            };
            const [data, total] =
                await this.folderStructureDbService.findAndCount(searchFilter);
            const transformedData = plainToClass(FolderStructureListResponseDTO, data, {
                excludeExtraneousValues: true,
            });
            const send_data = { data: transformedData, total, pagination };
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess(
                        { actions: "retrived", source: "Folder Structure" },
                        "en",
                        PaginationResponse(send_data)
                    )
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async deleteFolderStructure(req, res): Promise<FolderStructure> {
        try {
            const created_by = req?.user?.id
            const findFolder = await this.folderStructureDbService.findOne(
                {
                    where: {
                        id: req?.params.id,
                        is_deleted: false,
                        is_root: true
                    },
                    relations: ['created_by', 'department']
                }
            );
            if (!findFolder) {
                throw new CustomError({ code: 11002, source: "Folder Structure" });
            }

            if (findFolder.is_active) {
                throw new CustomError({ code: 110010 });
            }

            const folderBinded = new FolderStructure().bind({
                id: req?.params.id,
                is_active: false,
                is_deleted: true,
                deleted_at: new Date(),
                deleted_by: created_by
            })

            const deletedFolder = await this.folderStructureDbService.save(folderBinded);
            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'deleted', source: 'Folder Structure' },
                    'en',
                    { id: deletedFolder?.id }
                )
            );
        } catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }

    async activeInactive(req, res): Promise<FolderStructure> {
        try {
            const created_by = req?.user?.id
            const {body}= req;
            const findFolder = await this.folderStructureDbService.findOne({ where: { id: body.id,is_deleted:false,is_root:true }, relations: ['created_by','department'], depth: 2 });
            if (!findFolder) {
                throw new CustomError({ code: 11002, source: "Folder Structure" });
            }

            if(findFolder.is_active){
                throw new CustomError({ code: 110012 , source: 'Folder Structure' })
            }

            const activeExistingFolder = await this.folderStructureDbService.findOne({ where: { department: { id: findFolder.department.id }, is_root: true, is_active: true } })
            // if(activeExistingFolder){
            //     const bindActiveExistingFolder = new FolderStructure().bind({
            //         is_active: false
            //     });
            //     await this.folderStructureDbService.save(bindActiveExistingFolder);
            // }

            // const folderBinded = new FolderStructure().bind({
            //     id: body?.id,
            //     is_active:body?.is_active,
            //     updated_by:created_by
            // });

            // await this.folderStructureDbService.save(folderBinded);
            if (activeExistingFolder) {
                activeExistingFolder.is_active = false;
                await this.folderStructureDbService.save(activeExistingFolder);
            }
    
            // Update the current folder's is_active status
            findFolder.is_active = !body?.is_active;
            findFolder.updated_by = created_by;
    
            await this.folderStructureDbService.save(findFolder);
            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'update', source: 'Folder Structure' },
                    'en',
                    { id: body.id }
                )
            );

        } catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }

}