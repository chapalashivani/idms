import { Injectable } from '@nestjs/common';
import { DepartmentDbService } from 'src/common/db-services/department.db-service';
import { FolderDbService } from 'src/common/db-services/folder.db-service';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { FolderStructureDbService } from 'src/common/db-services/folder-structure.db-service';
import { ConfigService } from '@nestjs/config';
import * as fs from "fs";
import * as path from "path";
import { EntitySettingsTableDbService } from 'src/common/db-services/entity-settings.db-service';
import { Folder } from 'src/common/entities/folder.entity';
import { EntitySettingsTable, EntityType } from 'src/common/entities/entity-settings.entity';
import { PaginationResponse } from 'src/utility/search/pagination.response';
import { plainToClass } from 'class-transformer';
import { PaginationMapper } from 'src/utility/search/pagination.mapper';
import { OrderMapper } from 'src/utility/search/order.mapper';
import { FilterMapper } from 'src/utility/filter.mapper';

@Injectable()
export class FolderService {
    private readonly basePath: string;
    constructor(
        private readonly configService: ConfigService,
        private readonly folderDbService: FolderDbService,
        private readonly folderStructureDbService: FolderStructureDbService,
        private readonly departmentDbService: DepartmentDbService,
        private readonly entitySettingsTableDbService: EntitySettingsTableDbService,
        private readonly i18n: I18nIdmsService,
    ) { this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");}


    async createFolder(req, res): Promise<any> {
        try{

            const body = req?.body;
            const created_by = req?.user?.id;
            const root_path = `${body?.claim_number}-${body?.claimant_name}`;
            const findEntity = await this.entitySettingsTableDbService.findOne({
                where:{
                    name:body?.file_type,
                    entity_type:EntityType?.DOCUMENT,
                    is_active:true
                },
                relations:['structure.department']
            })
            // console.log(findEntity)
            if (findEntity) {
                
                const existingClaimFolder = await this.folderDbService.findOne({
                    where: { folder_name: root_path },
                });
                let rootFolder;
                if (!existingClaimFolder) {
                    let folderStructure = await this.folderStructureDbService.findOne({
                        where: { is_active:true, department: { id : findEntity?.structure?.department?.id },is_root:true},
                        relations: ['created_by','department','parent'],
                        depth:1
                    });
                    //Root Directory
                    const folderPath = path.join(
                        this.basePath,
                        root_path
                      );
                    if (!fs.existsSync(folderPath)) {
                        fs.mkdirSync(folderPath, { recursive: true });
                    }

                    //Root folder saved
                    rootFolder = await this.folderDbService.save(new Folder().bind({
                        folder_name: root_path,
                        folder_path: root_path,
                        claim_number:body?.claim_number,
                        is_root: true,
                        sub_folder_count:1,
                        entity_type: EntityType?.FOLDER,
                        created_by:created_by
                      }));

                    //first Level Folder
                    const createRecursive = async (folderData: any,current_path:string,parent: Folder | null = null) => {
                        if(!folderData?.is_multiple && body?.value) {

                            const entity = await this.entitySettingsTableDbService.findOne({
                                where:{
                                    structure:{
                                        id:folderData?.id
                                    },
                                    entity_type:EntityType?.FOLDER,
                                    is_active:true
                                },
                                relations:['structure.department']
                            })
                            const newFolderPath = path.join(
                                current_path,
                                folderData.folder_name.toLowerCase().replace(/ /g, "_")
                              );

                            // Folder creation in server
                            const folderPath = path.join(
                                this.basePath,
                                newFolderPath
                              );
                            if (!fs.existsSync(folderPath)) {
                                fs.mkdirSync(folderPath, { recursive: true });
                            }
                            const folder = new Folder().bind({
                                folder_name: folderData.folder_name,
                                entity_type: EntityType?.FOLDER,
                                folder_path:newFolderPath,
                                entity_setting: new EntitySettingsTable().bind({id:entity?.id}),
                                claim_number:body?.claim_number,
                                parent: parent, // Parent entity
                                is_root: parent === null, // Root folder if no parent
                                sub_folder_count: folderData.sub_folder && folderData.sub_folder.length ? folderData.sub_folder.length : 0,
                                created_by:created_by
                            });
            
                            const savedFolder = await this.folderDbService.save(folder);
            
                            if (folderData.sub_folder && folderData.sub_folder.length > 0) {
                                for (const child of folderData.sub_folder) {
                                    await createRecursive(child,newFolderPath,savedFolder);
                                }
                            }
                            return savedFolder;
                        }
                    };
        
                    await createRecursive(folderStructure,root_path,rootFolder); 
                }
                // let entityStructure = await this.folderStructureDbService.findAncestors({
                //     where: { is_active:true, id:findEntity?.structure?.id},
                //     relations: ['created_by','parent'],
                // });
                // let extractedPath = await this.getFolderHierarchy(entityStructure);
                // for(let i=0;i<extractedPath.length;i++) {
                //     let obj = extractedPath[i];
                //     if() {

                //     }
                // }
                // await this.findPathById(entityStructure,findEntity?.structure?.id,root_path)
                // console.log(extractedPath);
                // let parent: Folder | null = null;

                // for (const folderName of extractedPath) {
                //     // Check if folder already exists
                //     let folder = await this.folderDbService.findOne({
                //         where: { folder_name: folderName, parent },
                //     });

                //     // Create if not exists
                //     if (!folder) {
                //         await this.folderDbService.save(new Folder().bind({
                //             folder_name: folderName,
                //             parent,
                //         }))
                //     }
                //     // Set the parent for the next folder in the path
                //     parent = folder;
                // }

                // let subClaimant;
                // if(body?.value && findEntity?.structure?.is_multiple) {
                //     let subClaimantPath = `${body?.claim_number}-${body?.claimant_name}/${extractedPath}-${body[body?.value]}`
                //     const subClaimant = path.join(
                //         this.basePath,
                //         subClaimantPath,
                //       );
                //     if (!fs.existsSync(subClaimant)) {
                //         fs.mkdirSync(subClaimant, { recursive: true });
                //     }
                //     // console.log(subFolderPath,"subFolderPath")
                //     // await fs.writeFileSync(`${subFolderPath}/${req?.file?.originalname}`, Buffer.from(req?.file?.buffer));
                // } else {
                //     subClaimant = path.join(
                //         this.basePath,
                //         `${body?.claim_number}-${body?.claimant_name}/${extractedPath}`
                //       );
                //     if (!fs.existsSync(subClaimant)) {
                //         fs.mkdirSync(subClaimant, { recursive: true });
                //     }
                //     // await fs.writeFileSync(`${subFolderPath}/${req?.file?.originalname}`, Buffer.from(req?.file?.buffer));
                // }
               
                return res.status(200).send(
                    this.i18n.handleSuccess(
                        { actions: 'create', source: 'Folder' },
                        'en',
                        { id :rootFolder?.id ? rootFolder?.id : existingClaimFolder?.id}
                    )
                );
            } 
        } catch(error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }

    findPathById(folder: any, targetId: string, currentPath: string = ''): string[] | null {
        const newPath = `${currentPath}/${folder.folder_name}`;
    
        if (folder.id === targetId) {
          return newPath.split('/');
        }
        if (folder.sub_folder && folder.sub_folder.length > 0) {
          for (const subFolder of folder.sub_folder) {
            const result = this.findPathById(subFolder, targetId, newPath);
            if (result) return result;
          }
        }
    
        return null;
    }

    getFolderHierarchy(folder){
        if(!folder.is_root) {
            if (!folder.parent) {
                return [folder];
              }
              const parentHierarchy = this.getFolderHierarchy(folder.parent);
              return [...parentHierarchy, folder];
        } else{
            return [];
        }
        
    }
    // extractAllPaths(folder: any, currentPath: string = ''): string[] {
    //     const newPath = `${currentPath}/${folder.folder_name}`;
    //     let paths = [newPath];
    //     console.log(paths,"paths")
    //     if (folder.sub_folder && folder.sub_folder.length > 0) {
    //         for (const subFolder of folder.sub_folder) {
    //             if(!subFolder.is_multiple) {
    //                 paths = paths.concat(this.extractAllPaths(subFolder, newPath));
    //             }   
    //         }
    //     }
    //     return paths;
    // }

    // async createMultipleFolders(folderNames: string[]): Promise<void> {
    //     for (const folderName of folderNames) {
    //       if (!fs.existsSync(folderName)) {
    //         fs.mkdirSync(path.join(this.basePath, folderName));
    //       } 
    //     }
    // }

    async getFolderInfo(req, res): Promise<any> {
        try{
            const findFolder = await this.folderDbService.findOne({ where: { id: req?.params.id,is_deleted:false  }, relations: ['created_by','entity_setting','entity_setting.folder_properties'], depth: 2 });
            if (!findFolder) {
                throw new CustomError({ code: 11002, source: "Folder Structure" });
            }
            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'retrived', source: 'Folder Structure' },
                    'en',
                    findFolder
                )
            );
        } catch(error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }

    async listFolders(req, res) {
        try {
            const {param,body}=req;
            const pagination = PaginationMapper(param);
            const order = OrderMapper(param);
            const filter_input = body?.filter ? { ...body.filter } : {};
            filter_input.search_by = "version";
            const filters = FilterMapper(filter_input, param);
            const rootFolderFilter = { ...filters, is_root: true,is_deleted: false };
            const { skip, take } = pagination;
            const searchFilter: any = {
                where: rootFolderFilter,
                skip,
                take,
                order,
                relations: ["created_by",'sub_folder.sub_folder'],
            };
            const [data, total] =
                await this.folderDbService.findAndCount(searchFilter);
            // const transformedData = plainToClass(FolderStructureListResponseDTO, data, {
            //     excludeExtraneousValues: true,
            // });
            const send_data = { data: data, total, pagination };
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
}
