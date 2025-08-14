import { HttpStatus, Injectable, Post, Req, UseGuards } from '@nestjs/common';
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
import { plainToClass, plainToInstance } from 'class-transformer';
import { PaginationMapper } from 'src/utility/search/pagination.mapper';
import { OrderMapper } from 'src/utility/search/order.mapper';
import { FilterMapper } from 'src/utility/filter.mapper';
import { randomUUID } from 'crypto';
import { Account } from 'src/common/entities/account.entity';
import { MailService } from "../mail/mail.service";
import { Between, Equal, ILike, In, IsNull, LessThan, Like, MoreThan, Not, Raw } from 'typeorm';
import { startOfDay, endOfDay, sub } from 'date-fns';
import { Department } from 'src/common/entities/department.entity';
import { FolderTypeDbService } from 'src/common/db-services/folder-type.db-service';
import { FolderPathResponseDto, FolderResponseDto } from './types/folderResponse.type';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditType } from 'src/common/entities/audit.entity';
import { MarkedPageService } from '../marked-page/marked-page.service';
import { AuthGuard } from 'src/guard/auth.guard';
import { FileMarksDbService } from 'src/common/db-services/file-marks.db-service';
import { FileMarks } from 'src/common/entities/file-marker.entity';
import { MarkedPageDbService } from 'src/common/db-services/marked-page.db-service';
import { MarkedPageListResponseDto } from '../marked-page/types/marked-page.type';
import { DefaultEntitySettingsDbService } from 'src/common/db-services/default-entity-settings.db-service';
import { DefaultEntitySettingsTable } from 'src/common/entities/default-entity-settings.entity';
import { ENTITY_FIELD_LIST, getFormattedDate, Status, TempType } from 'src/utility/constants.utils';
import { FolderStructure } from 'src/common/entities/folder-structure.entity';
import { SambaService } from '../samba/samba.service';
import { FileOptionsTableDbService } from "src/common/db-services/file-options.db-service";
import { IsNotEmpty } from 'class-validator';
import { groupBy } from 'rxjs';
import { FileProcessingInfoDbService } from 'src/common/db-services/file-processing-info.db-service';
import { FileProcessingInfo } from 'src/common/entities/file-processing-info.entity';
import { MarkedPage } from 'src/common/entities/marked-page.entity';
import { commonService } from 'src/common/helpers/common.service';
import { LossDbService } from 'src/common/db-services/loss-type.db-service';
import { LossType } from 'src/common/entities/loss-type.entity';
import { DivisionDbService } from 'src/common/db-services/division.db-service';
import { Division } from 'src/common/entities/division.entity';
import { DeletedFolderDbService } from 'src/common/db-services/deleted-folder.db-service';
import { DeletedFolder } from 'src/common/entities/deleted-folder.entity';
import { FolderType } from 'src/common/entities/folder-type.entity';
import { StatusDbService } from 'src/common/db-services/status.db-service';
import { ExceptionTable, ExceptionType, IssueType } from 'src/common/entities/exception.entity';
import { ExceptionDbService } from 'src/common/db-services/exception.db-service';
import { TimeSeriesReducers } from 'redis';
import { TaskTableDbService } from 'src/common/db-services/task.db-service';
import { TaskTable } from 'src/common/entities/task.entity';
import { MailFileProcessingDbService } from 'src/common/db-services/mail-file-processing.db-service';
import { MailFileProcessingInfo } from 'src/common/entities/mail-file-processing-info.entity';
const archiver = require('archiver');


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
    private mailService: MailService,
    private folderTypeDbService: FolderTypeDbService,
    private eventEmitter: EventEmitter2,
    private readonly markedPageService: MarkedPageService,
    private readonly fileMarkerDbService:FileMarksDbService,
    private readonly markedPageDbService:MarkedPageDbService,
    private readonly sambaService:SambaService,
    private readonly defaultEntitySettingsDbService:DefaultEntitySettingsDbService,
    private fileOptionsTableDbService: FileOptionsTableDbService,
    private readonly fileProcessingInfoDbService: FileProcessingInfoDbService,
    private readonly divisionDbService:DivisionDbService,
    private readonly deletedFolderDbService: DeletedFolderDbService,
    private statusDbService: StatusDbService,
    private readonly exceptionDbService: ExceptionDbService,
    private readonly taskTableDbService: TaskTableDbService,
    private mailFileProcssingInfoDbService:MailFileProcessingDbService
  ) {
    this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
  }

  async findFieldNames(req, res): Promise<any> {
    try {
      const body = req?.body;
      const findEntity = await this.entitySettingsTableDbService.findOne({
        where: {
          name: body?.file_type,
          entity_type: EntityType?.DOCUMENT,
          structure:{
              folder_type:{
                name:body?.folder_type
              }
          },
          is_active: true,
        },
        relations: ["structure.department"],
      });
      if (!findEntity) {
        throw new CustomError({ code: 11002, source: "Entity" })
      }
      let folderStructure = await this.folderStructureDbService.findOne({
        where: {
          is_active: true,
          department: { id: findEntity?.structure?.department?.id },
          folder_type: { name: body?.folder_type },
          is_root: true,
        }
      });
      let values = [];
      const extractLatValues = async (
        obj
      ) => {
        if (obj?.field_name) {
          values.push(obj?.field_name)
        }
        if (obj.sub_folder && obj.sub_folder.length > 0) {
          for (const child of obj.sub_folder) {
            await extractLatValues(child);
          }
        }

      }
      await extractLatValues(folderStructure);
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Field Name" },
            "en",
            values
          )
        );
    } catch (err) {
      return res.status(400).send(this.i18n.handleError(err?.message, "en"));
    }
  }

  async findDivisionNames(req, res): Promise<any> {
    try {
      const body = req?.body;
      const findEntity = await this.entitySettingsTableDbService.find({
          where: {
            name: body?.file_type,
            entity_type: EntityType?.DOCUMENT,
            structure: {
              folder_type: { name: body?.folder_type },
            },
            is_active: true,
          },
          relations: ["structure.department", "division"],
        });

      const uniqueDivisions = Array.from(
        new Map(
          findEntity.map((item) => [
            item.division.division_code,
            {
              department_name: item.division.division_name,
              department_code: item.division.division_code,
            },
          ])
        ).values()
      );

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Division Name" },
            "en",
            uniqueDivisions
          )
        );
    } catch (err) {
      return res.status(400).send(this.i18n.handleError(err?.message, "en"));
    }
  }

  async checkFileNumberExist(req, res): Promise<any> {
    try {
      const body = req?.body;
      const findFolder = await this.folderDbService.findOne({
        where: { 
          file_number: body?.file_number,
          folder_type:{
            id: body?.folder_type
          },
          is_active: true, 
          is_deleted: false,
          is_root:true 
        }
      });
      if (!findFolder) {
        throw new CustomError({ code: 110059});
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder" },
            "en",
            findFolder
          )
        );
    } catch (err) {
      return res.status(400).send(this.i18n.handleError(err?.message, "en"));
    }
  }


  async createFolder(req, res, is_mail?): Promise<any> {
    try {
      const body = req?.body;
      const created_by = req?.user?.id;
      const root_path = body?.file_number && body?.file_name ? `${body?.file_number}-${body?.file_name}` : `${body?.file_number}`;
      // body.file_type = body.file_type ? body.file_type;

      //Folder type
      let folder_type = await this.folderTypeDbService.findOne({ where: { name: body?.folder_type } })
      if(!folder_type) {
        throw new CustomError({ code: 11002, source: 'File type' })
      }

      let findDivision;
      // if(body?.division) {
      // }
      let findEntity;
      if(body?.division) {
        findDivision = await this.divisionDbService.findOne({where:{division_code:body?.division}})
        findEntity = await this.entitySettingsTableDbService.findOne({
          where: {
            name: body?.file_type,
            entity_type: EntityType?.DOCUMENT,
            structure:{
              folder_type:{
                name:body?.folder_type
              }
            },
            division:{
              division_code:body?.division
            },
            is_active: true,
          },
          relations: ["structure.department"],
        }); 
      } else {
        findEntity = await this.entitySettingsTableDbService.findOne({
          where: {
            name: body?.file_type,
            entity_type: EntityType?.DOCUMENT,
            structure:{
              folder_type:{
                name:body?.folder_type
              }
            },
            is_active: true,
          },
          relations: ["structure.department"],
        }); 
      }
      let findStructure
      if (!findEntity) {
        findStructure = await this.folderStructureDbService.findOne({
          where: {
            is_active: true,
            folder_type: { name: body?.folder_type },
            is_root: true,
          },
          relations: ["created_by", "department", "parent"],
          depth: 1
        })
      }
      // console.log(findEntity)
      if (findEntity || findStructure) {
        const existingClaimFolder = await this.folderDbService.findOne({
          where: { folder_name: root_path },
        });

        if(existingClaimFolder && existingClaimFolder.is_freezed){
          throw new CustomError({code:110047,source:"Folder"})
        }
        let rootFolder;
        if (!existingClaimFolder) {
          let folderStructure
          if (!findStructure) {
            folderStructure = await this.folderStructureDbService.findOne({
              where: {
                is_active: true,
                department: { id: findEntity?.structure?.department?.id },
                folder_type:{
                  name:body?.folder_type
                },
                is_root: true,
              },
              relations: ["created_by", "department", "parent"],
              depth: 1,
            });
          } else {
            folderStructure = findStructure
          }
          //Root Directory
          //FS
          const folderPath = path.join(this.basePath, root_path);
          if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
          }

          //Samba
          // const isExist = await this.sambaService.folderExists(root_path);
          // if (!isExist) {
          //   await this.sambaService.createDirectory(root_path);
          // }
          let defaultFolder = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.FOLDER,is_active:true,is_deleted:false}})

          
          //Root folder saved
          rootFolder = await this.folderDbService.save(
            new Folder().bind({
              folder_name: root_path,
              file_number:body?.file_number,
              file_name:body?.file_name,
              insured_name: body?.file_name,
              folder_path: root_path,
              is_root: true,
              sub_folder_count: 0,
              entity_type: EntityType?.FOLDER,
              created_by: created_by,
              department: new Department().bind({ id: findEntity?.structure?.department?.id }),
              folder_type: folder_type?.id,
              // division:findDivision?.id ? new Division().bind({ id: findDivision?.id}) : null
            })
          );
          // const action = `<b>Claim folder ${rootFolder?.folder_name}</b> created for <b>Claim ${rootFolder?.file_number}</b>`
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "claim_folder_created", folder_name: rootFolder?.folder_name, file_number: rootFolder?.file_number
            }, "en"
          )

          this.eventEmitter.emit('event.data.audit', {
            action: audit_message["message"],
            created_by: created_by,
            audit_type: AuditType.FOLDER,
            folder: rootFolder?.id,
            file_number: rootFolder?.file_number,
            folder_name: rootFolder?.folder_name,
            color_code:audit_message["color_code"]
          });

          //first Level Folder
          const createRecursive = async (
            folderData: any,
            current_path: string,
            parent: Folder | null = null
          ) => {
            // folderData.folder_name = folderData.folder_name.replace(/\s+/g, '-')
            const entity = await this.entitySettingsTableDbService.findOne({
              where: {
                structure: {
                  id: folderData?.id,
                },
                entity_type: EntityType?.FOLDER,
                is_active: true,
              },
              relations: ["structure.department"],
            });
            let newFolderPath;
            let subClaimNumber;
            let folder_name;
            let service_provider;
            let sub_claimant_name;
            if (!folderData?.is_multiple && body?.value) {
              if (folderData?.is_root) {
                newFolderPath = path.join(
                  current_path,
                  `${folderData.folder_name}-${root_path}`
                );
                folder_name = `${folderData.folder_name}-${root_path}`
              } else {
                newFolderPath = path.join(
                  current_path,
                  folderData.folder_name
                );
                folder_name = folderData.folder_name
              }

            } else {
              if(body?.value[folderData?.field_name]) {
                newFolderPath = path.join(
                  current_path,
                  `${folderData.folder_name}-${body?.value[folderData?.field_name]}`
                );
                if(folderData?.field_name == ENTITY_FIELD_LIST?.CLAIMANT) {
                  sub_claimant_name =body?.value[folderData?.field_name]
                } else if(folderData?.field_name == ENTITY_FIELD_LIST?.SERVICE_PROVIDER) {
                  service_provider=body?.value[folderData?.field_name]
                }
                subClaimNumber = body?.sub_claim_number;
                folder_name = `${folderData.folder_name}-${body?.value[folderData?.field_name]}`
              }
            }

            if (newFolderPath && folder_name) {
              // Folder creation in server

              //FS
              const folderPath = path.join(this.basePath, newFolderPath);
              if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath, { recursive: true });
              }

              //SAMBA
              // const isExist = await this.sambaService.folderExists(newFolderPath);
              // if (!isExist) {
              //   // fs.mkdirSync(root_path, { recursive: true });
              //   await this.sambaService.createDirectory(newFolderPath);
              // }
              const folder = new Folder().bind({
                folder_name: folder_name,
                entity_type: EntityType?.FOLDER,
                folder_path: newFolderPath,
                sub_claim_number: subClaimNumber ? subClaimNumber : null,
                entity_setting: entity
                  ? new EntitySettingsTable().bind({ id: entity?.id })
                  : null,
                default_entity_setting: new DefaultEntitySettingsTable().bind({ id: defaultFolder?.id }),
                file_number: body?.file_number,
                file_name: body?.file_name,
                folder_properties: {
                  folder_type: entity?.name,
                  folder_description: entity?.description
                },
                sub_claimant_name: sub_claimant_name ? sub_claimant_name : null,
                service_provider: service_provider ? service_provider : null,
                parent: parent, // Parent entity
                is_root: parent === null, // Root folder if no parent
                created_by: created_by,
                structure: new FolderStructure().bind({id:folderData?.id}),
                // division:findDivision?.id ? new Division().bind({ id: findDivision?.id}) : null
              });

              if(parent) {
                const findParent = await this.folderDbService.findOne({
                  where: { id: parent?.id },
                });
                const updateParentCount = new Folder().bind({
                  id: findParent?.id,
                  sub_folder_count: findParent?.sub_folder_count + 1,
                  updated_by: created_by,
                });
                await this.folderDbService.save(updateParentCount);
              }
              
              const savedFolder = await this.folderDbService.save(folder);
              // const action = `<b>Claim folder ${savedFolder.folder_name}</b> created for <b>Claim ${savedFolder.file_number}</b>`
              let audit_message = await this.i18n.handleAudit(
                {
                  actions: "claim_folder_created", folder_name: savedFolder?.folder_name, file_number: savedFolder?.file_number
                }, "en"
              )

              this.eventEmitter.emit('event.data.audit', {
                action: audit_message["message"],
                created_by: created_by,
                audit_type: AuditType.FOLDER,
                folder: savedFolder?.id,
                file_number:savedFolder?.file_number,
                folder_name: savedFolder?.folder_name,
                color_code:audit_message["color_code"]
              });

              if (folderData.sub_folder && folderData.sub_folder.length > 0) {
                for (const child of folderData.sub_folder) {
                  await createRecursive(child, newFolderPath, savedFolder);
                }
              }
              return savedFolder;
            }
            // }
          };
          await createRecursive(folderStructure, root_path, rootFolder);
        }

        if (is_mail) {
          return rootFolder?.id ? rootFolder?.id : existingClaimFolder?.id;
        } else {
          return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "create", source: "Folder" },
              "en",
              { id: rootFolder?.id ? rootFolder?.id : existingClaimFolder?.id }
            )
          );
        }
      } else {
        throw new CustomError({ code: 11002, source: 'Entity' })
      }
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async uploadFile(req, res): Promise<any> {
    try {
      // console.log("==================================")
      // console.log("req?.files",req?.files)
      // console.log("==================================")
      // console.log("req?.body",req?.body)
      const file = req?.files?.file?.[0];
      if (!file) {
        throw new CustomError({ code: 11002, source: "File" });
      }
      const redact = req?.files?.redact ? req?.files?.redact?.[0] : null;
      const body = req?.body;
      let findDivision;
      if(body?.division) {
        findDivision = await this.divisionDbService.findOne({where:{division_code:body?.division}})
      }
      // body.file_type = body.file_type ? body.file_type;
      const created_by = req?.user?.id;
      const root_path = body?.file_number && body?.file_name ? `${body?.file_number}-${body?.file_name}` : `${body?.file_number}`;
      if (body?.file_number) {
        let topFolder;
        if(body?.file_number && body?.file_name) {
          topFolder = await this.folderDbService.findOne({
            where: { file_number: body?.file_number,file_name:body?.file_name,is_root:true },
          });
        } else {
          topFolder = await this.folderDbService.findOne({
            where: { file_number: body?.file_number,is_root:true },
          });
        }
       

        if(topFolder && topFolder.is_freezed){
          throw new CustomError({code:110047,source:"Folder"})
        }
        // let audit_message = await this.i18n.handleAudit(
        //   {
        //     actions: "File_uploaded_temp"
        //   }, "en"
        // )

        if(!topFolder) {
          let data = await this.uploadFileTemp(req,res,body)
          // const action = 'File uploaded in the temp folder'
          // this.eventEmitter.emit('event.data.audit', {
          //   action: audit_message["message"],
          //   created_by: created_by,
          //   audit_type: AuditType.DOCUMENT,
          //   folder: data.id,
          //   color_code:audit_message["color_code"]
          // });
          return res
            .status(200)
            .send(
              this.i18n.handleSuccess(
                { actions: "imported", source: "Folder" },
                "en",
                data
              )
            );
        }
        const value = body.value ? JSON.parse(body.value) : null;
        if(body?.file_type) {
          let findEntity;
          if(body?.division) {
            findEntity = await this.entitySettingsTableDbService.findOne({
              where: {
                name: body?.file_type,
                entity_type: EntityType?.DOCUMENT,
                is_active: true,
                structure:{
                  folder_type:{
                    name:body?.folder_type
                  }
                },
                division:{
                  division_code:body?.division
                },
              },
              relations: ["structure.department"],
            });
          } else {
            findEntity = await this.entitySettingsTableDbService.findOne({
              where: {
                name: body?.file_type,
                entity_type: EntityType?.DOCUMENT,
                is_active: true,
                structure:{
                  folder_type:{
                    name:body?.folder_type
                  }
                },
              },
              relations: ["structure.department"],
            });
          }
          
          // console.log(findEntity)
          // return;
          if (findEntity) {
            const existingClaimFolder = await this.folderDbService.findOne({
              where: { file_number: body?.file_number, is_root:true },
            });
            if (!existingClaimFolder) {
              throw new CustomError({ code: 11002, source: "Root folder" });
            }
            let entityStructure = await this.folderStructureDbService.findAncestors(
              {
                where: { is_active: true, id: findEntity?.structure?.id },
                relations: ["created_by", "parent"],
              }
            );
            let extractedPath = await this.folderUnshiftPath(entityStructure);
            let temp = root_path;
            let root_folder_details = existingClaimFolder?.id
            for (let i = 0; i < extractedPath.length; i++) {
              let obj = extractedPath[i];
              let folder_name;
              let sub_claimant_name;
              let service_provider;
              if(!obj?.is_root) {
                let checkParentCreated = extractedPath.find(i=>i.id == obj.parent.id);
                if(checkParentCreated?.is_not_created) {
                  obj["is_not_created"] = true;
                  continue;
                }
              }
              if (obj?.is_multiple) {
                
                if(value[obj?.field_name]) {
                  if(obj?.field_name == ENTITY_FIELD_LIST?.CLAIMANT) {
                    sub_claimant_name = value[obj?.field_name]
                  } else if(obj?.field_name == ENTITY_FIELD_LIST?.SERVICE_PROVIDER) {
                    service_provider= value[obj?.field_name]
                  }
                  temp = path.join(temp, `${obj?.folder_name}-${value[obj?.field_name]}`);
                  folder_name = `${obj?.folder_name}-${value[obj?.field_name]}`;
                }
              } else {
                if (obj?.is_root) {
                  folder_name = `${obj?.folder_name}-${root_path}`;
                  temp = path.join(temp, folder_name)
                } else {
                  temp = path.join(temp, obj?.folder_name)
                  folder_name = obj?.folder_name;
                }
              }
              if(temp && folder_name) {
                const existingClaimFolder = await this.folderDbService.findOne({
                  where: { folder_path: temp },
                });
                obj["is_not_created"] = false;
                //FS
                let addBasePath = path.join(this.basePath, temp);

                //SAMBA
                // let addBasePath = temp;
                let savedFolder;
    
                let defaultDocument = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.DOCUMENT,is_active:true,is_deleted:false}})
                let defaultFolder = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.FOLDER,is_active:true,is_deleted:false}})
                if (!existingClaimFolder) {
    
                  let removeLastPath = temp.replace(/\/[^\/]+$/, '')
                  const findParentFolder = await this.folderDbService.findOne({
                    where: { folder_path: removeLastPath },
                  });
                  const entity = await this.entitySettingsTableDbService.findOne({
                    where: {
                      structure: {
                        id: obj?.id,
                      },
                      entity_type: EntityType?.FOLDER,
                      is_active: true,
                    },
                    relations: ["structure.department"],
                  });
    
                  //FS
                  if (!fs.existsSync(addBasePath)) {
                    fs.mkdirSync(addBasePath, { recursive: true });
                  }

                  //SAMBA
                  // const isExist = await this.sambaService.folderExists(addBasePath);
                  // if (!isExist) {
                  //   // fs.mkdirSync(root_path, { recursive: true });
                  //   await this.sambaService.createDirectory(addBasePath);
                  // }
                  const folder = new Folder().bind({
                    folder_name: folder_name,
                    entity_type: EntityType?.FOLDER,
                    folder_path: temp,
                    entity_setting: entity
                      ? new EntitySettingsTable().bind({ id: entity?.id })
                      : null,
                      default_entity_setting: new DefaultEntitySettingsTable().bind({id:defaultFolder?.id}),
                    folder_properties: {
                      folder_type: entity?.name,
                      folder_description: entity?.description
                    },
                    file_number: body?.file_number,
                    file_name: body?.file_name,
                    // temp_id: body?.temp_id,
                    sub_claimant_name: sub_claimant_name ? sub_claimant_name : null,
                    service_provider: service_provider ? service_provider : null,
                    sub_claim_number: findParentFolder?.sub_claim_number,
                    parent: new Folder().bind({ id: findParentFolder?.id }),
                    created_by: created_by,
                    structure: new FolderStructure().bind({id:obj?.id}),
                    division: findDivision?.id ? new Division().bind({id:findDivision?.id}) : null
                  });
                  const updateParentCount = new Folder().bind({
                    id: findParentFolder?.id,
                    sub_folder_count: findParentFolder?.sub_folder_count + 1,
                    updated_by: created_by,
                  });
                  await this.folderDbService.save(updateParentCount);
                  savedFolder = await this.folderDbService.save(folder);
                  // const action = `<b>Claim folder ${savedFolder?.folder_name}</b> created for <b>Claim ${savedFolder?.file_number}</b>`
                  let audit_message = await this.i18n.handleAudit(
                    {
                      actions: "claim_folder_created" ,folder_name:savedFolder.folder_name, file_number:savedFolder.file_number
                    }, "en"
                  )     
                  this.eventEmitter.emit('event.data.audit', {
                    action: audit_message["message"],
                    created_by: created_by,
                    audit_type: savedFolder.entity_type,
                    folder: savedFolder.id,
                    file_number: savedFolder?.file_number,
                    folder_name: savedFolder?.folder_name,
                    color_code:audit_message["color_code"]
                  });
                }
                if (obj?.folder_name == findEntity?.structure?.folder_name) {
                  let date = getFormattedDate();
                  //FS
                  await fs.writeFileSync(`${addBasePath}/${date}-${file?.originalname}`, Buffer.from(file?.buffer));
                  //SAMBA
                  // await this.sambaService.writeFile(`${addBasePath}`,`${date}-${file?.originalname}`,Buffer.from(file?.buffer))
                  let date1 = getFormattedDate();
                  if(redact) {
                    //FS
                    await fs.writeFileSync(`${addBasePath}/${date}-${redact?.originalname}`, Buffer.from(redact?.buffer));

                    //SAMBA
                    //await this.sambaService.writeFile(`${addBasePath}`,`${date}-${redact?.originalname}`,Buffer.from(redact?.buffer))
                  }
                  let findDocumentByTempId;
                  if(body?.dup_files && body?.dup_files.length) {
                    findDocumentByTempId = await this.folderDbService.find({where:{temp_id:In(body?.dup_files)}});
                  }
                  const createDocumentBind = new Folder().bind({
                    display_folder_name:`${file?.originalname.replace(/_/g, ' ')}`,
                    folder_name: `${date}-${file?.originalname}`,
                    redact_document_path: redact ? `${temp}/${date}-${redact?.originalname}` : null,
                    entity_type: EntityType?.DOCUMENT,
                    temp_id: body.temp_id,
                    folder_path: `${temp}/${date}-${file?.originalname}`,
                    entity_setting: findEntity
                      ? new EntitySettingsTable().bind({ id: findEntity?.id })
                      : null,
                      default_entity_setting: new DefaultEntitySettingsTable().bind({id:defaultDocument?.id}),
                    folder_properties: {
                      document_type: findEntity?.name,
                      document_description: findEntity?.description
                    },
                    file_number: body?.file_number,
                    file_name: body?.file_name,
                    sub_claim_number: body?.sub_claim_number,
                    parent: new Folder().bind({ id: savedFolder ? savedFolder?.id : existingClaimFolder?.id }),
                    created_by: created_by,
                    structure: new FolderStructure().bind({id:findEntity?.structure?.id}),
                    is_duplicate: findDocumentByTempId && findDocumentByTempId.length ? true : false,
                    duplicate_files :findDocumentByTempId && findDocumentByTempId.length ? findDocumentByTempId.map((d) => {
                      return new Folder().bind({ id: d?.id });
                    }) : null,
                    division: findDivision?.id ? new Division().bind({id:findDivision?.id}) : null
                  }); 
                  let createDocument = await this.folderDbService.save(createDocumentBind);
                  let audit_message = await this.i18n.handleAudit(
                    {
                      actions: "document_uploaded", document_name:createDocument?.display_folder_name,folder_name:savedFolder ? savedFolder?.folder_name : existingClaimFolder?.folder_name
                    }, "en"
                  )     
                  // const action = `<b>${createDocument?.display_folder_name}</b> document is uploaded in <b>${savedFolder ? savedFolder?.folder_name : existingClaimFolder?.folder_name}</b>`
                  this.eventEmitter.emit('event.data.audit', {
                    action: audit_message["message"],
                    created_by: created_by,
                    audit_type: createDocument.entity_type,
                    folder: createDocument.id,
                    file_number:createDocument?.file_number,
                    folder_name: createDocument?.display_folder_name,
                    color_code:audit_message["color_code"]
                  });
                  if (body.temp_id) {
                    let findFile = await this.fileProcessingInfoDbService.findOne({where:{temp_id:body?.temp_id}});
                    if (findFile) {
                      const exsitingException = await this.exceptionDbService.findOne({
                        where: {
                          task_id: findFile.file_processing_code,
                          issue_type: IssueType.PROCESSING_ERROR,
                          resolved_at: null
                        }
                      })
                      if (exsitingException) {
                        const exceptionBind = new ExceptionTable().bind({
                          id: exsitingException.id,
                          resolved_at: new Date()
                        });
                        await this.exceptionDbService.save(exceptionBind);
                      }
                      await this.fileProcessingInfoDbService.save(new FileProcessingInfo().bind({
                        id: findFile?.id,
                        action: `<b>${createDocument?.display_folder_name}</b> file is uploaded in the <b>${savedFolder ? savedFolder?.folder_name : existingClaimFolder?.folder_name}</b>`,
                        is_completed: true,
                        file_number:body?.file_number
                      }));
                    }
                  }
                  // let {dir,}
                  const { dir, name, ext } = path.parse(`${date}-${file?.originalname}`);
                  if(ext == '.pdf') {
                    await this.markedPageService.uploadFileToSplit(file,createDocument?.id,root_folder_details)
                  }
                }
                const updateParentCount = new Folder().bind({
                  id: savedFolder ? savedFolder?.id : existingClaimFolder?.id,
                  sub_folder_count: obj?.folder_name == findEntity?.structure?.folder_name ? (savedFolder ? savedFolder?.sub_folder_count + 1 : existingClaimFolder?.sub_folder_count + 1) : (savedFolder ? savedFolder?.sub_folder_count : existingClaimFolder?.sub_folder_count),
                  updated_by: created_by,
                });
                await this.folderDbService.save(updateParentCount);
              } else {
                obj["is_not_created"] = true;
                await this.uploadFileTemp(req,res,body)
              }
            }
            return res
              .status(200)
              .send(
                this.i18n.handleSuccess(
                  { actions: "imported", source: "Folder" },
                  "en",
                  { id: existingClaimFolder?.id }
                )
              );
          } else {
            let data = await this.uploadFileTemp(req,res,body)
            return res
              .status(200)
              .send(
                this.i18n.handleSuccess(
                  { actions: "imported", source: "Folder" },
                  "en",
                  data
                )
              );
          }
        } else {
          let data = await this.uploadFileTemp(req,res,body)
          return res
            .status(200)
            .send(
              this.i18n.handleSuccess(
                { actions: "imported", source: "Folder" },
                "en",
                data
              )
            );
        }
      } else {
        let data = await this.uploadFileTemp(req,res,body)
        return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "imported", source: "Folder" },
              "en",
              data
            )
          );
      }

    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async duplicateFile(req, res): Promise<any> {
    try {
      const file = req?.files?.file?.[0];
      if (!file) {
        throw new CustomError({ code: 11002, source: "File" });
      }
      const redact = req?.files?.redact ? req?.files?.redact?.[0] : null;
      const body = req?.body;
      const created_by = req?.user?.id;

      const findDocument = await this.folderDbService.findOne({
        where: { temp_id: body?.temp_id,entity_type:EntityType?.DOCUMENT },
        relations:['entity_setting','parent','structure']
      });

      if (!findDocument) {
        throw new CustomError({ code: 11002, source: "File" });
      }

      let root_folder = await this.folderDbService.findOne({
        where:{ file_number:findDocument?.file_number,is_root:true}
      })
      let defaultDocument = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.DOCUMENT,is_active:true,is_deleted:false}})
      if(findDocument) {
        const { dir:dir1, name:name1, ext:ext1 } = path.parse(`${findDocument?.folder_path}`);
        const {name:name2, ext:ext2} = path.parse(`${findDocument?.display_folder_name}`);
        let date = getFormattedDate();
        // await fs.writeFileSync(`${addBasePath}/${date}-${req?.file?.originalname}`, Buffer.from(req?.file?.buffer));
        await this.sambaService.writeFile(`${dir1}`,`${date}-${findDocument?.display_folder_name}`,Buffer.from(file?.buffer))
        let date1 = getFormattedDate();
        if(redact) {
          await this.sambaService.writeFile(`${dir1}`,`${date1}-${name2}-redact${ext2}`,Buffer.from(redact?.buffer))
        }
        

        const createDocumentBind = new Folder().bind({
          display_folder_name:`${name2}-${findDocument?.parent?.sub_folder_count+1}${ext2}`,
          folder_name: `${date}-${findDocument?.display_folder_name}`,
          redact_document_path: redact ? `${dir1}/${date1}-${name2}-redact-${findDocument?.parent?.sub_folder_count+1}${ext2}` : null,
          entity_type: EntityType?.DOCUMENT,
          temp_id: body.dup_temp_id,
          folder_path: `${dir1}/${date}-${findDocument?.display_folder_name}`,
          entity_setting: findDocument?.entity_setting
            ? new EntitySettingsTable().bind({ id: findDocument?.entity_setting?.id })
            : null,
          default_entity_setting: defaultDocument ? new DefaultEntitySettingsTable().bind({id:defaultDocument?.id}) : null,
          folder_properties: {
            document_type: findDocument?.entity_setting?.name,
            document_description: findDocument?.entity_setting?.description
          },
          file_number: findDocument?.file_number,
          file_name: findDocument?.file_name,
          sub_claim_number: findDocument?.sub_claim_number,
          parent: findDocument?.parent ? new Folder().bind({ id:findDocument?.parent?.id  }) : null,
          created_by: created_by,
          structure: findDocument?.structure ? new FolderStructure().bind({id:findDocument?.structure?.id}) : null,
          is_duplicate:true,
          duplicate_description:`Files ${findDocument?.display_folder_name} and ${name2}-${findDocument?.parent?.sub_folder_count+1}${ext2} are duplicates`
        });
        let createDocument = await this.folderDbService.save(createDocumentBind);
        const updateParentCount = new Folder().bind({
          id: findDocument?.parent?.id,
          sub_folder_count: findDocument?.parent ? findDocument?.parent?.sub_folder_count+1 : 1,
          updated_by: created_by,
        });
        await this.folderDbService.save(updateParentCount);
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "document_uploaded", document_name:createDocument?.display_folder_name,folder_name:findDocument?.parent?.folder_name  }, "en"
        )     
        // const action = `<b>${createDocument?.display_folder_name}</b> file is uploaded in the <b>${findDocument?.parent?.folder_name}</b>`
        this.eventEmitter.emit('event.data.audit', {
          action: audit_message["message"],
          created_by: created_by,
          audit_type: createDocument.entity_type,
          folder: createDocument.id,
          file_number:createDocument?.file_number,
          folder_name: createDocument?.display_folder_name,
          color_code:audit_message["color_code"]
        });
        // let {dir,}
        const { dir, name, ext } = path.parse(`${date}-${file?.originalname}`);
        if(ext == '.pdf') {
          file.originalname = `${name2}-${findDocument?.parent?.sub_folder_count+1}${ext2}`
          await this.markedPageService.uploadFileToSplit(file,createDocument?.id,root_folder?.id)
        }
      }
      return res
          .status(200)
          .send(
            this.i18n.handleSuccess(
              { actions: "imported", source: "Folder" },
              "en",
              { id:findDocument?.parent?.id}
            )
          );
    } catch(error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  //unshift folder
  folderUnshiftPath(folder) {
    let structure = [];
    let currentFolder = folder;

    while (currentFolder) {
      structure.unshift(currentFolder)
      currentFolder = currentFolder.parent;
    }
    return structure;
  }

  //Upload file to Temp
  // async uploadFileTemp(req,res,body) {
  //   try {
  //     const file = req?.files?.file?.[0];
  //     const redact = req?.files?.redact?.[0];
  //     const created_by = req?.user?.id;
  //     let findDivision;
  //     if(body?.division) {
  //       findDivision = await this.divisionDbService.findOne({where:{division_code:body?.division}})
  //     }
  //     console.log("==================================")
  //     console.log("file",req?.files?.file?.[0])
  //     console.log("==================================")
  //     console.log("==================================")
  //     console.log("redact",req?.files?.redact?.[0])
  //     console.log("==================================")
  //     if (body.file_number && body.file_name) {
  //       const tempFolderStructure = await this.folderStructureDbService.findOne({
  //         where: { folder_type: {name: body.folder_type}, is_active: true, is_temp: true },
  //         relations: ["created_by", "department", "parent"],
  //       });
  //       if (!tempFolderStructure) {
  //         throw new CustomError({ code: 11002, source: "Temp folder structure" });
  //       }
  //       const root_folder_details = await this.folderDbService.findOne({
  //         where: { file_number: body?.file_number, is_root: true },
  //         relations: ["structure"],
  //       });
  //       const existingTempFolder = await this.folderDbService.findOne({
  //         where: { file_number: body?.file_number, structure: {id: tempFolderStructure.id}, entity_type: EntityType?.FOLDER},
  //       });
  //       if(existingTempFolder && existingTempFolder.is_freezed){
  //         throw new CustomError({code:110047,source:"Folder"})
  //       }
  //       if (!existingTempFolder) {
  //         throw new CustomError({ code: 11002, source: "Temp folder" });
  //       }
  //       let date = getFormattedDate();
  //       const folderFullPath = path.join(this.basePath, existingTempFolder?.folder_path);
  //       if (!fs.existsSync(folderFullPath)) {
  //         fs.mkdirSync(folderFullPath, { recursive: true });
  //       }
  //       await fs.writeFileSync(`${folderFullPath}/${date}-${file?.originalname}`, Buffer.from(file?.buffer));
  //       if (redact) {
  //         const redactFullPath = path.join(this.basePath, existingTempFolder?.folder_path);
  //         if (!fs.existsSync(redactFullPath)) {
  //           fs.mkdirSync(redactFullPath, { recursive: true });
  //         }
  //         await fs.writeFileSync(`${redactFullPath}/${date}-${redact?.originalname}`, Buffer.from(redact?.buffer));
  //       }
  //       const folderPath = path.join(existingTempFolder?.folder_path, `${date}-${file?.originalname}`);

  //       const folder  = new Folder().bind({
  //         display_folder_name:`${file?.originalname.replace(/_/g, ' ')}`,
  //         folder_name: `${date}-${file?.originalname}`,
  //         folder_path: folderPath,
  //         redact_document_path: redact ? path.join(existingTempFolder?.folder_path, `${date}-${redact?.originalname}`) : null,
  //         entity_type: EntityType?.DOCUMENT,
  //         file_number: body?.file_number,
  //         file_name: body?.file_name,
  //         insured_name: body?.file_name,
  //         is_root: false,
  //         is_manual:true,
  //         temp_id: body?.temp_id,
  //         parent: new Folder().bind({ id: existingTempFolder?.id }),
  //         sub_folder_count: 0,
  //         created_by: created_by,
  //         structure: new FolderStructure().bind({id:tempFolderStructure?.id}),
  //         division: findDivision?.id ? new Division().bind({id:findDivision?.id}) : null
  //       })

  //       const saveFolder = await this.folderDbService.save(folder);
  //       if (body.temp_id) {
  //         let findFile = await this.fileProcessingInfoDbService.findOne({where:{temp_id:body?.temp_id}});
  //         if (findFile) {
  //           const exsitingException = await this.exceptionDbService.findOne({
  //             where: {
  //               doc_id: findFile.file_processing_code,
  //               issue_type: IssueType.PROCESSING_ERROR,
  //               resolved_at: null
  //             }
  //           })
  //           if (exsitingException) {
  //             const exceptionBind = new ExceptionTable().bind({
  //               id: exsitingException.id,
  //               resolved_at: new Date()
  //             });
  //             await this.exceptionDbService.save(exceptionBind);
  //           }
  //           await this.fileProcessingInfoDbService.save(new FileProcessingInfo().bind({
  //             id: findFile?.id,
  //             action: `<b>${saveFolder?.display_folder_name}</b> file is uploaded in the <b>${existingTempFolder?.folder_name}</b>`,
  //             is_completed: true,
  //             file_number: body?.file_number || null
  //           }));
  //         }
  //       }

  //       const parantFolder = new Folder().bind({
  //         id: existingTempFolder?.id,
  //         sub_folder_count: existingTempFolder?.sub_folder_count + 1,
  //         updated_by: created_by
  //       })

  //       await this.folderDbService.save(parantFolder);

  //       const { dir, name, ext } = path.parse(`${date}-${file?.originalname}`);
  //       if(ext == '.pdf') {
  //         await this.markedPageService.uploadFileToSplit(file,saveFolder?.id,root_folder_details)
  //       }

  //       return {
  //         id: saveFolder.id,
  //       }
  //     } else {
  //       let addBasePath = "Temp";
  //       const value = body.value ? JSON.parse(body.value) : null;
  //       const tempFolder = await this.folderDbService.findOne({
  //         where: { folder_path: addBasePath },
  //       });
        
  //       //FS
  //       addBasePath = path.join(this.basePath,addBasePath);
  //       if (!fs.existsSync(addBasePath)) {
  //         fs.mkdirSync(addBasePath, { recursive: true });
  //       }
        
  //       //SAMBA
  //       // const isExist = await this.sambaService.folderExists(addBasePath);
  //       // if (!isExist) {
  //         //   // fs.mkdirSync(root_path, { recursive: true });
  //         //   await this.sambaService.createDirectory(addBasePath);
  //         // }
  //         if (tempFolder) {
  //           let date = getFormattedDate(); 
  //           // const newUUID = randomUUID();
  //           // const parsed1 = path.parse(`${date}-${file?.originalname}`);
  //           //FS
  //           await fs.writeFileSync(`${addBasePath}/${date}-${file?.originalname}`, Buffer.from(file?.buffer));
            
  //           //SAMBA
  //           // await this.sambaService.writeFile(`${addBasePath}`,`${date}-${file?.originalname}`,Buffer.from(file?.buffer))
  //           let date1 = getFormattedDate(); 
  //           // const newUUID1 = randomUUID();
  //           // let parsed2
  //           if (redact) {
  //             // parsed2 = path.parse(`${date1}-${redact?.originalname}`);
              
  //             //FS
  //             await fs.writeFileSync(`${addBasePath}/${date}-${redact?.originalname}`, Buffer.from(redact?.buffer));
              
  //             //SAMBA
  //             //await this.sambaService.writeFile(`${addBasePath}`,`${date}-${redact?.originalname}`,Buffer.from(redact?.buffer))
  //           }
            
  //           let defaultDocument = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.DOCUMENT,is_active:true,is_deleted:false}})
  //           let findDocumentByTempId;
  //           if(body?.dup_files && body?.dup_files.length) {
  //             findDocumentByTempId = await this.folderDbService.find({where:{temp_id:In(body?.dup_files)}});
  //           }
  //           const createDocumentBind = new Folder().bind({
  //             display_folder_name:`${file?.originalname.replace(/_/g, ' ')}`,
  //             folder_name:`${date}-${file?.originalname}`,
  //             redact_document_path: redact ? `Temp/${date}-${redact?.originalname}`: null,
  //             entity_type: EntityType?.DOCUMENT,
  //             temp_id: req?.body.temp_id,
  //             folder_path: `Temp/${date}-${file?.originalname}`,
  //             file_number: body?.file_number,
  //             file_name: body?.file_name,
  //             sub_claim_number: body?.sub_claim_number,
  //             parent: new Folder().bind({ id: tempFolder?.id }),
  //             created_by: req?.user?.id,
  //             default_entity_setting: new DefaultEntitySettingsTable().bind({id:defaultDocument?.id}),
  //             is_duplicate: findDocumentByTempId && findDocumentByTempId.length ? true : false,
  //             duplicate_files :findDocumentByTempId && findDocumentByTempId.length ? findDocumentByTempId.map((d) => {
  //               return new Folder().bind({ id: d?.id });
  //             }) : null,
  //             reason:{
  //               reason:body?.reason || null,
  //               file_number:body?.file_number || null,
  //               file_name:body?.file_name || null,
  //               sub_claim_number:body?.sub_claim_number || null,
  //               sub_claimant_name:value ? value[ENTITY_FIELD_LIST?.CLAIMANT] : null,
  //               service_provider:value ? value[ENTITY_FIELD_LIST?.SERVICE_PROVIDER] : null,
  //               file_type:body?.file_type || null
  //             },
  //             division:findDivision?.id ? new Division().bind({id:findDivision?.id}) : null
  //           });
  //           let createDocument = await this.folderDbService.save(createDocumentBind);
            
  //           console.log("==================================")
  //           console.log("createDocumentBind",createDocumentBind)
  //           console.log("==================================")
  //           // if(parsed1?.ext == '.pdf') {
  //             //   await this.markedPageService.uploadFileToSplit(file,createDocument?.id,root_id)
  //             // }
  //             const updateParentCount = new Folder().bind({
  //               id: tempFolder?.id,
  //               sub_folder_count: tempFolder?.sub_folder_count + 1,
  //               updated_by: req?.user?.id
  //             });
  //             await this.folderDbService.save(updateParentCount);
  //             let audit_message = await this.i18n.handleAudit(
  //               {
  //                 actions: "File_uploaded_temp" ,folder_name:createDocument.display_folder_name }, "en"
  //             )     
  //             // const action = `<b>${createDocument.display_folder_name}</b> document is uploaded in the Temp folder`
  //             this.eventEmitter.emit('event.data.audit', {
  //               action: audit_message["message"],
  //               created_by: created_by,
  //               audit_type: AuditType.DOCUMENT,
  //               folder: createDocument.id,
  //               folder_name: createDocument.display_folder_name,
  //               color_code:audit_message["color_code"]
  //             });
              
  //             if (body.temp_id) {
  //               let findFile = await this.fileProcessingInfoDbService.findOne({where:{temp_id:body?.temp_id}});
  //               if (findFile) {
  //                 await this.fileProcessingInfoDbService.save(new FileProcessingInfo().bind({
  //                   id: findFile?.id,
  //                   action: audit_message["message"],
  //                   is_completed: true,
  //                   file_number: body?.file_number || null,
  //                   color_code:audit_message["color_code"]
  //                 }));
  //               }
  //               const status = await this.statusDbService.findOne({
  //                 where: { name: Status.UNASSIGNED, is_active: true, is_deleted: false },
  //               });
  //               const exsitingException = await this.exceptionDbService.findOne({
  //                 where: {
  //                   task_id: findFile.file_processing_code,
  //                   issue_type: IssueType.PROCESSING_ERROR,
  //                   resolved_at: null
  //                 }
  //               })
  //               if (exsitingException) {
  //                 const exceptionBind = new ExceptionTable().bind({
  //                   id: exsitingException.id,
  //                   resolved_at: new Date()
  //                 });
  //                 await this.exceptionDbService.save(exceptionBind);
  //               }
  //               if (!body?.file_number) {
  //                 this.eventEmitter.emit('event.data.exception', {
  //                   description: 'File number missing',
  //                   issue_type: IssueType?.MISSING_FILE_NUMBER,
  //                   assigned_to: null,
  //                   is_deadline_missed: false,
  //                   document_name: findFile?.file_name,
  //                   status: status?.id,
  //                   doc_id: findFile?.file_processing_code,
  //                   folder: createDocument.id,
  //                   type: ExceptionType.DOCUMENT,
  //                   doc_temp_id: body.temp_id
  //                 });
  //                 let audit_message = await this.i18n.handleAudit(
  //                   {
  //                     actions: "file_number_missing" }, "en"
  //                 )   
                  
  //                 this.eventEmitter.emit('event.data.audit', {
  //                   action: audit_message["message"],
  //                   created_by: created_by,
  //                   audit_type: AuditType.DOCUMENT,
  //                   folder: createDocument.id,
  //                   folder_name: createDocument.display_folder_name,
  //                   color_code:audit_message["color_code"]
  //                 });
  //               }
  //             }
  //           }
  //           return {
  //             id: tempFolder?.id
  //           }
  //         }
  //   } catch (error) {
  //     return res.status(400).send(this.i18n.handleError(error?.message, "en"));
  //   }
  // }

  async uploadFileTemp(req,res,body,unique?) {
    try {
      const file = unique ? body.files.file : req?.files?.file?.[0];
      const redact = unique ? body.files.redact : req?.files?.redact?.[0];
      const created_by = req?.user?.id;
      let findDivision;
      if(body?.division) {
        findDivision = await this.divisionDbService.findOne({where:{division_code:body?.division}})
      }
      // console.log("==================================")
      // console.log("file",req?.files?.file?.[0])
      // console.log("==================================")
      // console.log("==================================")
      // console.log("redact",req?.files?.redact?.[0])
      // console.log("==================================")
      //For New mail Concept when file_number and file_name received after extraction
      if (body.file_number && body.file_name) {
        const tempEntity = await this.entitySettingsTableDbService.findOne({
          where: { structure: { folder_type: {name: body.folder_type}},is_active: true, is_temp: true }
        });
        const tempFolderStructure = await this.folderStructureDbService.findOne({
          where: { entity_settings: { id: tempEntity.id } },
          relations: ["created_by", "department", "parent"],
        });
        if (!tempFolderStructure) {
          throw new CustomError({ code: 11002, source: "Temp folder structure" });
        }
        const root_folder_details = await this.folderDbService.findOne({
          where: { file_number: body?.file_number, is_root: true },
          relations: ["structure"],
        });
        const existingTempFolder = await this.folderDbService.findOne({
          where: { file_number: body?.file_number, structure: {id: tempFolderStructure.id}, entity_type: EntityType?.FOLDER},
        });
        if(existingTempFolder && existingTempFolder.is_freezed){
          throw new CustomError({code:110047,source:"Folder"})
        }
        if (!existingTempFolder) {
          throw new CustomError({ code: 11002, source: "Temp folder" });
        }
        let date = getFormattedDate();
        const folderFullPath = path.join(this.basePath, existingTempFolder?.folder_path);
        if (!fs.existsSync(folderFullPath)) {
          fs.mkdirSync(folderFullPath, { recursive: true });
        }
        await fs.writeFileSync(`${folderFullPath}/${date}-${file?.originalname}`, Buffer.from(file?.buffer));
        if (redact) {
          const redactFullPath = path.join(this.basePath, existingTempFolder?.folder_path);
          if (!fs.existsSync(redactFullPath)) {
            fs.mkdirSync(redactFullPath, { recursive: true });
          }
          await fs.writeFileSync(`${redactFullPath}/${date}-${redact?.originalname}`, Buffer.from(redact?.buffer));
        }
        const folderPath = path.join(existingTempFolder?.folder_path, `${date}-${file?.originalname}`);
        let  findDocumentByTempId
        if (body?.dup_files && body?.dup_files.length) {
         findDocumentByTempId = await this.folderDbService.find({
            where: { temp_id: In(body?.dup_files) }
          });
        }

        const folder  = new Folder().bind({
          display_folder_name:`${file?.originalname.replace(/_/g, ' ')}`,
          folder_name: `${date}-${file?.originalname}`,
          folder_path: folderPath,
          redact_document_path: redact ? path.join(existingTempFolder?.folder_path, `${date}-${redact?.originalname}`) : null,
          entity_type: EntityType?.DOCUMENT,
          file_number: body?.file_number,
          file_name: body?.file_name,
          insured_name: body?.file_name,
          is_root: false,
          is_manual:false,
          temp_id: body?.temp_id,
          parent: new Folder().bind({ id: existingTempFolder?.id }),
          sub_folder_count: 0,
          created_by: created_by,
          structure: new FolderStructure().bind({id:tempFolderStructure?.id}),
          division: findDivision?.id ? new Division().bind({id:findDivision?.id}) : null,
          entity_setting: tempEntity
          ? new EntitySettingsTable().bind({ id: tempEntity?.id })
            : null,
          folder_properties: {
            document_type: tempEntity?.name,
            document_description: tempEntity?.description
          },
          duplicate_files: findDocumentByTempId && findDocumentByTempId.length ? findDocumentByTempId.map((d) => 
            {
           return new Folder().bind(
            { id: d?.id })}) : null 
          })

        const saveFolder = await this.folderDbService.save(folder);
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "document_placement", document_name:saveFolder?.display_folder_name, folder_name:existingTempFolder? existingTempFolder?.folder_name : root_folder_details?.folder_name
          }, "en"
        )
        this.eventEmitter.emit('event.data.audit', {
          action: audit_message["message"],
          created_by: created_by,
          temp_id: body?.temp_id,
          audit_type: saveFolder.entity_type,
          folder: saveFolder.id,
          file_number:saveFolder?.file_number,
          folder_name: saveFolder?.display_folder_name,
          color_code:audit_message["color_code"]
        });
        if (body.temp_id && !unique) {
          let findFile = await this.fileProcessingInfoDbService.findOne({where:{temp_id:body?.temp_id}});
          if (findFile) {
            const existingException = await this.exceptionDbService.findOne({
              where: {
                doc_id: findFile.file_processing_code,
                issue_type: IssueType.PROCESSING_ERROR,
                resolved_at: null
              }
            })
            if (existingException) {
              const exceptionBind = new ExceptionTable().bind({
                id: existingException.id,
                resolved_at: new Date()
              });
              await this.exceptionDbService.save(exceptionBind);
            }
            await this.fileProcessingInfoDbService.save(new FileProcessingInfo().bind({
              id: findFile?.id,
              action: `<b>${saveFolder?.display_folder_name}</b> file is uploaded in the <b>${existingTempFolder?.folder_name}</b>`,
              is_completed: true,
              file_number: body?.file_number || null
            }));
          }
        }else {
          let findFile = await this.mailFileProcssingInfoDbService.findOne({where:{temp_id:body?.temp_id},relations:["outlook_mail"]});
          if (findFile) {
            const exsitingException = await this.exceptionDbService.findOne({
              where: {
                doc_id: findFile.outlook_mail.mail_processing_code,
                issue_type: IssueType.PROCESSING_ERROR,
                resolved_at: null
              }
            })
            if (exsitingException) {
              const exceptionBind = new ExceptionTable().bind({
                id: exsitingException.id,
                resolved_at: new Date()
              });
              await this.exceptionDbService.save(exceptionBind);
            }
            await this.mailFileProcssingInfoDbService.save(new MailFileProcessingInfo().bind({
              id: findFile?.id,
              action: `<b>${saveFolder?.display_folder_name}</b> file is uploaded in the <b>${existingTempFolder?.folder_name}</b>`,
              is_completed: true,
              file_number: body?.file_number || null
            }));
          }
        }

        const parantFolder = new Folder().bind({
          id: existingTempFolder?.id,
          sub_folder_count: existingTempFolder?.sub_folder_count + 1,
          updated_by: created_by
        })

        await this.folderDbService.save(parantFolder);

        const { dir, name, ext } = path.parse(`${date}-${file?.originalname}`);
        if(ext == '.pdf') {
          await this.markedPageService.uploadFileToSplit(file,saveFolder?.id,root_folder_details)
        }

        return {
          id: saveFolder.id,
        }
      } else {
        const value = body.value ? JSON.parse(body.value) : null;
        const folderType = await this.folderTypeDbService.findOne({
          where: { name: TempType.TEMP, is_active: true }
        })
        if( !folderType) {
          throw new CustomError({ code: 11002, source: "Temp folder type" });
        }
        const folderStructure = await this.folderStructureDbService.findOne({
          where: { folder_type: { id: folderType.id }, is_root: true, is_active: true },
          relations: ["department"],
        })
        if (!folderStructure) {
          throw new CustomError({ code: 11002, source: "Temp folder structure" });
        }
        let unique_number = unique ? unique : Math.floor(10000000 + Math.random() * 90000000);
        body.file_name = TempType.TEMP;
        let root_path = `Temp-${unique_number}`;
        const existingTempFolder = await this.folderDbService.findOne({
          where: { folder_path: root_path, is_root: true}
        });
        let defaultDocument = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.DOCUMENT,is_active:true,is_deleted:false}})
        let rootFolder;
        if (!existingTempFolder) {

          const folderPath = path.join(this.basePath, root_path);
          if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
          }
          rootFolder = await this.folderDbService.save(
            new Folder().bind({
              folder_name: root_path,
              file_number: unique_number,
              file_name: body?.file_name,
              insured_name: body?.file_name,
              folder_path: root_path,
              is_root: true,
              sub_folder_count: 0,
              entity_type: EntityType?.FOLDER,
              created_by: created_by,
              department: new Department().bind({ id: folderStructure?.department?.id }),
              folder_type: folderType?.id,
              division: findDivision?.id ? new Division().bind({id:findDivision?.id}) : null,
            })
          );
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "claim_folder_created", folder_name: rootFolder?.folder_name, file_number: rootFolder?.file_number
            }, "en"
          )

          this.eventEmitter.emit('event.data.audit', {
            action: audit_message["message"],
            created_by: created_by,
            audit_type: AuditType.FOLDER,
            folder: rootFolder?.id,
            file_number: rootFolder?.file_number,
            folder_name: rootFolder?.folder_name,
            color_code:audit_message["color_code"]
          });
          let newFolderPath;
          const createRecursive = async (
            folderData: any,
            current_path: string,
            parent: Folder | null = null
          ) => {
            const entity = await this.entitySettingsTableDbService.findOne({
              where: {
                structure: {
                  id: folderData?.id,
                },
                entity_type: EntityType?.FOLDER,
                is_active: true,
              },
              relations: ["structure.department"],
            });
            let folder_name;
            if (folderData?.is_root) {
              newFolderPath = path.join(
                current_path,
                `${folderData.folder_name}-${root_path}`
              );
              folder_name = `${folderData.folder_name}-${root_path}`
            } else {
              newFolderPath = path.join(
                current_path,
                folderData.folder_name
              );
              folder_name = folderData.folder_name
            }
            
            if (newFolderPath && folder_name) {
              const folderPath = path.join(this.basePath, newFolderPath);
              if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath, { recursive: true });
              }
              let defaultFolder = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.FOLDER,is_active:true,is_deleted:false}})
              
              const folder = new Folder().bind({
                folder_name: folder_name,
                entity_type: EntityType?.FOLDER,
                folder_path: newFolderPath,
                entity_setting: entity
                ? new EntitySettingsTable().bind({ id: entity?.id })
                  : null,
                default_entity_setting: new DefaultEntitySettingsTable().bind({ id: defaultFolder?.id }),
                file_number: unique_number,
                file_name: body?.file_name,
                folder_properties: {
                  folder_type: entity?.name,
                  folder_description: entity?.description
                },
                parent: parent,
                is_root: parent === null,
                created_by: created_by,
                structure: new FolderStructure().bind({id:folderData?.id}),
                division:findDivision?.id ? new Division().bind({ id: findDivision?.id}) : null
              });
              
              if(parent) {
                const findParent = await this.folderDbService.findOne({
                  where: { id: parent?.id },
                });
                const updateParentCount = new Folder().bind({
                  id: findParent?.id,
                  sub_folder_count: findParent?.sub_folder_count + 1,
                  updated_by: created_by,
                });
                await this.folderDbService.save(updateParentCount);
              }
              
              const savedFolder = await this.folderDbService.save(folder);

              let audit_message = await this.i18n.handleAudit(
                {
                  actions: "claim_folder_created", folder_name: savedFolder?.folder_name, file_number: savedFolder?.file_number
                }, "en"
              )

              this.eventEmitter.emit('event.data.audit', {
                action: audit_message["message"],
                created_by: created_by,
                audit_type: AuditType.FOLDER,
                folder: savedFolder?.id,
                file_number:savedFolder?.file_number,
                folder_name: savedFolder?.folder_name,
                color_code:audit_message["color_code"]
              });

              if (folderData.sub_folder && folderData.sub_folder.length > 0) {
                for (const child of folderData.sub_folder) {
                  await createRecursive(child, newFolderPath, savedFolder);
                }
              }
              return savedFolder;
            }
          };
          await createRecursive(folderStructure, root_path, rootFolder);
        }
          const doc_entity = await this.entitySettingsTableDbService.findOne({
            where: {
              structure: { folder_type: { id: folderType?.id }},
              is_temp: true,
              entity_type: EntityType?.DOCUMENT,
              is_active: true,
            },
            relations:['structure']
          })
          const doc_structure = doc_entity?.structure;
          // await this.folderStructureDbService.findOne({
          //   where: {
          //     entity_settings: { id: doc_entity?.id },
          //     is_active: true,
          //   }
          // })
          const parentFolder = await this.folderDbService.findOne({
            where: {
              structure: { id: doc_structure?.id },
              entity_type: EntityType?.FOLDER,
              file_number: unique_number,
            }
          });
          if (!parentFolder) {
            throw new CustomError({ code: 11002, source: "Temp folder" });
          }
          const folderPath = path.join(parentFolder?.folder_path)
          let date = getFormattedDate();
          const folderFullPath = path.join(this.basePath, folderPath);
          if (!fs.existsSync(folderFullPath)) {
            fs.mkdirSync(folderFullPath, { recursive: true });
          }
          await fs.writeFileSync(`${folderFullPath}/${date}-${file?.originalname}`, Buffer.from(file?.buffer));
          if (redact) {
            const redactFullPath = path.join(this.basePath, folderPath);
            if (!fs.existsSync(redactFullPath)) {
              fs.mkdirSync(redactFullPath, { recursive: true });
            }
            await fs.writeFileSync(`${redactFullPath}/${date}-${redact?.originalname}`, Buffer.from(redact?.buffer));
          }
          let  findDocumentByTempId
          if (body?.dup_files && body?.dup_files.length) {
           findDocumentByTempId = await this.folderDbService.find({
              where: { temp_id: In(body?.dup_files) }
            });
          }
          const docPath = path.join(folderPath, `${date}-${file?.originalname}`);
          const folder = new Folder().bind({
            display_folder_name:`${file?.originalname.replace(/_/g, ' ')}`,
            folder_name: `${date}-${file?.originalname}`,
            folder_path: docPath,
            redact_document_path: redact ? path.join(folderPath, `${date}-${redact?.originalname}`) : null,
            entity_type: EntityType?.DOCUMENT,
            file_number: unique_number,
            file_name: body?.file_name,
            insured_name: body?.file_name,
            is_root: false,
            is_manual:false,
            temp_id: body?.temp_id,
            parent: new Folder().bind({ id: parentFolder?.id }),
            sub_folder_count: 0,
            created_by: created_by,
            structure: new FolderStructure().bind({id:doc_structure?.id}),
            entity_setting: doc_entity
            ? new EntitySettingsTable().bind({ id: doc_entity?.id })
              : null,
            folder_properties: {
              document_type: doc_entity?.name,
              document_description: doc_entity?.description
            },
            reason: {
              reason: body?.reason || null,
              file_number: body?.file_number || null,
              file_name: body?.file_name || null,
              sub_claim_number: body?.sub_claim_number || null,
              sub_claimant_name: value ? value[ENTITY_FIELD_LIST?.CLAIMANT] : null,
              service_provider: value ? value[ENTITY_FIELD_LIST?.SERVICE_PROVIDER] : null,
              file_type: body?.file_type || null
            },
            division:findDivision?.id ? new Division().bind({ id: findDivision?.id}) : null,
            duplicate_files: findDocumentByTempId && findDocumentByTempId.length ? findDocumentByTempId.map((d) => 
              {
             return new Folder().bind(
              { id: d?.id })}) : null 
            })
        const saveFolder = await this.folderDbService.save(folder);
        const updateParentCount = new Folder().bind({
          id: parentFolder?.id,
          sub_folder_count: parentFolder?.sub_folder_count + 1,
          updated_by: created_by,
        });
        await this.folderDbService.save(updateParentCount);
        const { dir, name, ext } = path.parse(`${date}-${file?.originalname}`);
        if(ext == '.pdf') {
          await this.markedPageService.uploadFileToSplit(file,saveFolder?.id,existingTempFolder ? existingTempFolder : rootFolder.id)
        }
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "document_placement", document_name:saveFolder?.display_folder_name, folder_name:parentFolder?.folder_name
          }, "en"
        )
        this.eventEmitter.emit('event.data.audit', {
          action: audit_message["message"],
          created_by: created_by,
          audit_type: saveFolder.entity_type,
          temp_id: body?.temp_id,
          folder: saveFolder.id,
          file_number:saveFolder?.file_number,
          folder_name: saveFolder?.display_folder_name,
          color_code:audit_message["color_code"]
        });
        if (body.temp_id && !unique) {
          let findFile = await this.fileProcessingInfoDbService.findOne({where:{temp_id:body?.temp_id}});
          if (findFile) {
            const exsitingException = await this.exceptionDbService.findOne({
              where: {
                doc_id: findFile.file_processing_code,
                issue_type: IssueType.PROCESSING_ERROR,
                resolved_at: null
              }
            })
            if (exsitingException) {
              const exceptionBind = new ExceptionTable().bind({
                id: exsitingException.id,
                resolved_at: new Date()
              });
              await this.exceptionDbService.save(exceptionBind);
            }
            await this.fileProcessingInfoDbService.save(new FileProcessingInfo().bind({
              id: findFile?.id,
              action: `<b>${saveFolder?.display_folder_name}</b> file is uploaded in the <b>${parentFolder?.folder_name}</b>`,
              is_completed: true,
              file_number: body?.file_number || unique_number ||  null
            }));
          }
        } else {
          let findFile = await this.mailFileProcssingInfoDbService.findOne({where:{temp_id:body?.temp_id},relations:["outlook_mail"]});
          if (findFile) {
            const exsitingException = await this.exceptionDbService.findOne({
              where: {
                doc_id: findFile.outlook_mail.mail_processing_code,
                issue_type: IssueType.PROCESSING_ERROR,
                resolved_at: null
              }
            })
            if (exsitingException) {
              const exceptionBind = new ExceptionTable().bind({
                id: exsitingException.id,
                resolved_at: new Date()
              });
              await this.exceptionDbService.save(exceptionBind);
            }
            await this.mailFileProcssingInfoDbService.save(new MailFileProcessingInfo().bind({
              id: findFile?.id,
              action: `<b>${saveFolder?.display_folder_name}</b> file is uploaded in the <b>${parentFolder?.folder_name}</b>`,
              is_completed: true,
              file_number: body?.file_number || unique_number || null
            }));
          }
        }
        return {
          id: rootFolder ? rootFolder.id : existingTempFolder?.id,
        }
      }
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async uploadFileTempWithUniqueNumber(req,res,body) {
    try {
      const fileList = req.files?.file || [];
      const redactList = req.files?.redact || [];
      const unique_number = body?.unique_number || Math.floor(10000000 + Math.random() * 90000000);
      if (body.file_number && body.file_name) {
        req.body.value = {}
        await this.createFolder(req, res, true);
      }
      let ids=[]
      for (let i=0; i < body?.tempIds?.length; i++) {
        const dup_files=body?.dup_files.length ? body?.dup_files[i]: []
        const data = {
          ...body,
          temp_id: body?.tempIds[i],
          dup_files: dup_files,
          files: {
            file: fileList[i],
            redact: redactList[i]
          }
        }
        ids.push(await this.uploadFileTemp(req, res, data, unique_number));
      }
      // const id = await Promise.all(body?.tempIds.map(async(temp_id, i) => {
      //   const file = fileList?.[i];
      //   const redact = redactList?.[i];
      
      //   // if (!file || !redact) return Promise.resolve();
      
      //   const data = {
      //     ...body,
      //     temp_id,
      //     files: { file, redact },
      //   };
      
      //   return await this.uploadFileTemp(req, res, data, unique_number);
      // }));
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess(
          { actions: "imported", source: "Folder" },
          "en",
          ids
        )
      );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }
  

  async getFolderInfo(req, res): Promise<any> {
    try {
      const findFolder = await this.folderDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false },
        relations: [
          "division",
          "created_by",
          "folder_type",
          "entity_setting",
          "entity_setting.folder_properties",
          "entity_setting.permissions",
          "linked_files",
          "linked_files.folder_type",
          "linked_files.department",
          "default_entity_setting",
          "default_entity_setting.folder_properties",
          "structure",
          "duplicate_files",
          "task_details",
          "locked_by"
        ],
        depth: 2,
      });
      if (!findFolder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder" },
            "en",
            findFolder
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async getFullFolderInfo(req, res): Promise<any> {
    try {
      const findFolder = await this.folderDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false },
        relations: [
          "created_by",
          "folder_type",
          "entity_setting",
          "entity_setting.folder_properties",
          "entity_setting.permissions",
          "linked_files",
          "linked_files.folder_type",
          "linked_files.department",
          "default_entity_setting",
          "default_entity_setting.folder_properties",
          "structure",
          "duplicate_files",
          "task_details",
          "file_marks",
          "duplicate_folder",
          "locked_by"
        ],
      });
      if (!findFolder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }
      const markedPages = await this.markedPageDbService.find({
        where: {
          root_folder: { id: findFolder.id },
          is_marked: true
        },
        relations: ['page_mark', 'created_by'],
        order: {
          page_number: 'asc'
        }
      });
      findFolder['marked_page'] = markedPages.length;
      findFolder['duplicate_folder_count'] = findFolder?.duplicate_folder?.length || 0;
      findFolder['tasks_count'] = findFolder?.task_details?.length || 0;
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder" },
            "en",
            findFolder
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  filterFoldersRecursive(folder: any, division_id: string): any | null {
    const isMatchingDivision =
      folder.division === null ||
      String(folder.division?.id) === String(division_id);

    if (!isMatchingDivision) {
      return null;
    }

    const filteredSubFolders = Array.isArray(folder.sub_folder)
      ? folder.sub_folder
        .map((sub: any) => this.filterFoldersRecursive(sub, division_id))
        .filter((sub: any) => sub !== null)
      : [];

    return {
      ...folder,
      sub_folder: filteredSubFolders,
    };
  }
  
  
  async getFullTreeInfo(req, res, body): Promise<any> {
    try {
      const findFolder = await this.folderDbService.findOne({
        where: { file_number: body.file_number, folder_type: { id: body?.folder_type} , is_root: true, is_active: true, is_deleted: false },
        relations: [
          "division",
          "created_by",
          "folder_type",
          "entity_setting",
          "entity_setting.permissions",
          "entity_setting.folder_properties",
          "linked_files",
          "linked_files.folder_type",
          "linked_files.department",
          "default_entity_setting",
          "default_entity_setting.folder_properties",
          "structure",
          "duplicate_files",
          "task_details",
          "file_marks",
          "duplicate_folder"
        ],
      });
      if (!findFolder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }
      
      const markedPages = await this.markedPageDbService.find({
        where: {
          root_folder: { id: findFolder.id },
          is_marked: true
        },
        relations: ['page_mark', 'created_by'],
        order: {
          page_number: 'asc'
        }
      });
      findFolder['marked_page'] = markedPages.length;
      findFolder['duplicate_folder_count'] = findFolder?.duplicate_folder?.length || 0;
      findFolder['tasks_count'] = findFolder?.task_details?.length || 0;
      let findFolders;
      if(body.division) {
        findFolders = await this.filterFoldersRecursive(findFolder, body.division);
      } else {
        findFolders = findFolder
      }
      
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder" },
            "en",
            findFolders
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async listFolders(req, res) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      const filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "file_number,file_name";

      // if (query?.search && query?.search != "Temp") {
      //   filter_input.folder_name = Not('temp');
      //   delete filter_input?.is_temp;
      // } else if (!query?.search) {
      //   filter_input.folder_name = Not('temp');
      //   delete filter_input?.is_temp;
      // }

      if (filter_input.folder_type) {
        filter_input.folder_type = {
          id: filter_input.folder_type
        }
      }

      if(filter_input.folder_ids) {
        filter_input.id = In(filter_input.folder_ids);
        delete filter_input.folder_ids;
      }
      filter_input.is_root = true
      filter_input.is_manual = false
      filter_input.is_deleted = false
      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;
      // order["sub_folder"] = {
      //   "sub_folder":{
      //      'created_at': 'ASC'
      //   },
      //   'created_at': 'ASC'
      // }
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: [
          "sub_folder.sub_folder", 
          "sub_folder.duplicate_files", 
          "sub_folder.structure",
          "sub_folder.entity_setting.permissions",
          "sub_folder.sub_folder.duplicate_files",
          "sub_folder.sub_folder.structure",
          "sub_folder.sub_folder.entity_setting",
          "sub_folder.sub_folder.entity_setting.permissions",
          "duplicate_files",
          "duplicate_folder",
          "linked_files",
          "created_by", 
          "folder_type", 
          "department",
          'file_marks',
          "structure",
          "division"
        ],
      };
      const [data, total] =await this.folderDbService.findAndCount(searchFilter);
      const updatedData = await Promise.all(
        data.map(async element => {
          element["marked_page"] = await this.markedPageDbService.count({
            where: {
              root_folder: {
                id: element.id
              },
              is_marked: true
            },
            relations: ['page_mark', 'created_by'],
            order: {
              page_number: "asc"
            }
          }) || 0;

          const userDivisions = await this.divisionDbService.find({
            where: [
              {
                accounts: { account: { id: req?.user?.id } },
                is_common: true,
                is_active: true,
                is_deleted: false
              },
              {
                accounts: { account: { id: req?.user?.id }, is_admin: true },
                is_active: true,
                is_deleted: false
              },
              {
                accounts: { account: { id: req?.user?.id }},
                is_active: true,
                is_deleted: false
              }
            ],
            relations: ["accounts", "accounts.account"],
          });
          
          const commonDivision = userDivisions.find(d => d.is_common);
          const allowedDivisionIds = userDivisions.map(d => d.id);
          
      
          element['tasks_count'] = await this.taskTableDbService.count({
            where: {
              root_id:{
                id:element.id
              },
              is_active: true,
              is_deleted: false,
              ...(commonDivision ? {} : { division: { id: In(allowedDivisionIds) } })
            },
          }) || 0;
          // element["marked_page"] = findMarkedPages || 0;
          // element['duplicate_folder_count'] = element?.duplicate_folder?.length || 0;
          // element['tasks_count'] = element?.task_details?.length || 0;
          return element;
        })
      );
      const send_data = { data: updatedData, total, pagination };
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

  async linkedFolderLists(req, res, param: any, body: any): Promise<any> {
    try {
      const page = parseInt(param?.page) || 1;
      const limit = parseInt(param?.per_page) || 10;
      const offset = (page - 1) * limit;

      const filter_input = body?.filter ? { ...body.filter } : {};
      // defaults from your old implementation
      filter_input.search_by = "file_number";
      filter_input.is_root = true;
      filter_input.is_deleted = false;

      // handle start_date similar to old implementation
      if (filter_input.start_date) {
        if (filter_input.start_date_type === 'one_or_more') {
          filter_input.created_at_gte = startOfDay(new Date(filter_input.start_date));
        } else if (filter_input.start_date_type === 'before') {
          // before => less than that day
          filter_input.created_at_lt = startOfDay(new Date(filter_input.start_date));
        }
        delete filter_input.start_date;
        delete filter_input.start_date_type;
      }

      // keep direct scalar values (folder_type, file_number, department, folder_name)
      if (filter_input.folder_type) {
        // we leave it as id (folder_type id)
        filter_input.folder_type = filter_input.folder_type;
      }
      if (filter_input.file_number) {
        filter_input.file_number = filter_input.file_number;
      }
      if (filter_input.department) {
        filter_input.department = filter_input.department;
      }
      if (filter_input.folder_name) {
        filter_input.folder_name = filter_input.folder_name;
      }

      // if parent_id present -> exclude parent + its linked files
      if (filter_input.parent_id) {
        const findFolder = await this.folderDbService.findOne({
          where: { id: filter_input.parent_id, is_active: true, is_deleted: false },
          relations: ['linked_files'],
        });

        const linkedIds = findFolder?.linked_files?.map(i => i.id) || [];
        // exclude both parent and linked files
        filter_input.exclude_ids = Array.from(new Set([filter_input.parent_id, ...linkedIds]));
        delete filter_input.parent_id;
      }

      // call the raw SQL pagination helper
      const [data, total] = await this.folderDbService.findAndCountWithoutTemp(
        filter_input,
        limit,
        offset
      );

      const send_data = { data, total, pagination: { page, per_page: limit, found: data.length } };

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Linked Folder List" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

   async duplicateFolderToLinkLists(req, res, param: any, body: any): Promise<any> {
    try {
      const page = parseInt(param?.page) || 1;
      const limit = parseInt(param?.per_page) || 10;
      const offset = (page - 1) * limit;

      const filter_input = body?.filter ? { ...body.filter } : {};
      // defaults from your old implementation
      filter_input.search_by = "file_number";
      filter_input.is_root = true;
      filter_input.is_deleted = false;

      // handle start_date similar to old implementation
      if (filter_input.start_date) {
        if (filter_input.start_date_type === 'one_or_more') {
          filter_input.created_at_gte = startOfDay(new Date(filter_input.start_date));
        } else if (filter_input.start_date_type === 'before') {
          // before => less than that day
          filter_input.created_at_lt = startOfDay(new Date(filter_input.start_date));
        }
        delete filter_input.start_date;
        delete filter_input.start_date_type;
      }

      // keep direct scalar values (folder_type, file_number, department, folder_name)
      if (filter_input.folder_type) {
        // we leave it as id (folder_type id)
        filter_input.folder_type = filter_input.folder_type;
      }
      if (filter_input.file_number) {
        filter_input.file_number = filter_input.file_number;
      }
      if (filter_input.department) {
        filter_input.department = filter_input.department;
      }
      if (filter_input.folder_name) {
        filter_input.folder_name = filter_input.folder_name;
      }

      // if parent_id present -> exclude parent + its duplicate_files files
      if (filter_input.parent_id) {
        const findFolder = await this.folderDbService.findOne({
          where: { id: filter_input.parent_id, is_active: true, is_deleted: false },
          relations: ['duplicate_folder'],
        });

        const linkedIds = findFolder?.duplicate_folder?.map(i => i.id) || [];
        // exclude both parent and linked files
        filter_input.exclude_ids = Array.from(new Set([filter_input.parent_id, ...linkedIds]));
        delete filter_input.parent_id;
      }

      // call the raw SQL pagination helper
      const [data, total] = await this.folderDbService.findAndCountWithoutTemp(
        filter_input,
        limit,
        offset
      );

      const send_data = { data, total, pagination: { page, per_page: limit, found: data.length } };

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Duplicate Folder List" },
            "en",
            PaginationResponse(send_data)
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async listSubClaimant(req, res) {
    try {
      const { body } = req;
      const data = await this.folderDbService.listSubClaimantName(body)
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Sub Claimant" },
            "en",
            data
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async serviceProviderList(req, res) {
    try {
      const { body } = req;
      const data = await this.folderDbService.serviceProviderList(body)
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Service Provider" },
            "en",
            data
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }


  async saveLinkedFolder(req, res) {
    const user = req?.user;
    try {
      const { body } = req;

      const findFolder = await this.folderDbService.findOne({
        where: { id: body?.parent_id, is_active: true, is_deleted: false },
        relations: ['linked_files']
      });   
      if (!findFolder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }

      if(findFolder && findFolder.is_freezed){
        throw new CustomError({code:110047,source:"Folder"})
      }

      const findFolders = await this.folderDbService.find({ where: { id: In(body?.folders), is_active: true, is_deleted: false } })

      const invalidFolderIds = body?.folders.filter(id => !findFolders.map(i => i.id).includes(id));
      if (invalidFolderIds.length) {
        throw new Error(`Invalid Folder are ${invalidFolderIds}`);
      }

      const alreadyLinkedIds = body?.folders.filter(id => findFolder?.linked_files.map(i => i.id).includes(id));
      if (alreadyLinkedIds.length) {
        throw new Error(`Already linked File are ${alreadyLinkedIds}`);
      }

      let prevLinkedFiles;
      if(findFolder?.linked_files.length) {
        prevLinkedFiles= [...findFolder?.linked_files.map(i=>i.id),...body?.folders]
      } else {
        prevLinkedFiles = body?.folders
      }
      const folderBind = new Folder().bind({
        id: body?.parent_id,
        linked_files: prevLinkedFiles.map((d) => {
          return new Folder().bind({ id: d });
        }),
      })
      const reverseFolderBind = await Promise.all(body?.folders.map(async i => {
        const find_reverse_folder = await this.folderDbService.findOne({
          where: { id:i, is_active: true, is_deleted: false },
          relations: ['linked_files']
        });
        let prevLinkedFiles;
        if(find_reverse_folder?.linked_files.length) {
          prevLinkedFiles= [...find_reverse_folder?.linked_files.map(i=>i.id),findFolder?.id]
        } else {
          prevLinkedFiles = [findFolder?.id]
        }
        return new Folder().bind({
          id: i,
          linked_files: prevLinkedFiles.map((d) => {
            return new Folder().bind({ id: d });
          }),
        })
      }))
      // await this.folderDbService.save(reverseFolderBind)
      const saveFolder = await this.folderDbService.saveMultiple([folderBind,...reverseFolderBind])
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "linked_files_added",folder_name: findFolder.entity_type == EntityType.DOCUMENT ? findFolder.display_folder_name : findFolder?.folder_name}, "en"
      )     
      // const action = `<b>Linked files</b> added for <b>${findFolder.entity_type == EntityType.DOCUMENT ? findFolder.display_folder_name : findFolder?.folder_name}</b>`
      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by: user,
        audit_type: findFolder.entity_type,
        folder: findFolder.id,
        file_number:findFolder?.file_number,
        folder_name: findFolder.entity_type == EntityType.DOCUMENT ? findFolder?.display_folder_name : findFolder?.folder_name,
        color_code:audit_message["color_code"]
      });

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "linked", source: "Folder" },
            'en',
            { id: findFolder?.id }
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
    }

  }

  async removeLinkedFolder(req, res) {
    const user = req?.user;
    try {
      const { body } = req;
      const findParentFolder = await this.folderDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false },
        relations: ['linked_files']
      });
      if (!findParentFolder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }
      if(findParentFolder && findParentFolder.is_freezed){
        throw new CustomError({code:110047,source:"Folder"})
      }

      const findFolder = await this.folderDbService.findOne({
        where: { id: body?.linked_file_id, is_active: true, is_deleted: false },
        relations: ['linked_files']
      });
      if (!findFolder) {
        throw new CustomError({ code: 11002, source: "Linked File" });
      }
      if(findFolder && findFolder.is_freezed){
        throw new CustomError({code:110047,source:"Document"})
      }

      const removeFolderId = findParentFolder?.linked_files.filter(obj => obj?.id !=body?.linked_file_id).map(obj => obj.id);
      const InverseremoveFolderId = findFolder?.linked_files.filter(obj => obj?.id !=req?.params.id).map(obj => obj.id);

      let folders=[];
      // if(removeFolderId && removeFolderId.length) {
        folders.push(new Folder().bind({
          id: req?.params.id,
          linked_files: removeFolderId.map((d) => {
            return new Folder().bind({ id: d });
          }) ?? []
        }))
      // }

      // if(InverseremoveFolderId && InverseremoveFolderId.length) {
        folders.push(new Folder().bind({
          id: body?.linked_file_id,
          linked_files: InverseremoveFolderId.map((d) => {
            return new Folder().bind({ id: d });
          }) ?? []
        }))
      // }

      const saveFolder = await this.folderDbService.saveMultiple(folders)
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "linked_files_removed",folder_name: findFolder.entity_type == EntityType.DOCUMENT ? findFolder.display_folder_name : findFolder?.folder_name}, "en"
      )     
      // const action = `<b>Linked files</b> removed for <b>${findFolder.entity_type === EntityType.DOCUMENT ? findFolder?.display_folder_name : findFolder?.folder_name}</b>`
      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by: user,
        audit_type: findParentFolder.entity_type,
        folder: findParentFolder.id,
        file_number:findParentFolder?.file_number,
        folder_name: findFolder.entity_type === EntityType.DOCUMENT ? findFolder?.display_folder_name : findFolder?.folder_name,
        color_code:audit_message["color_code"]
      });

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "removeLinked"},
            'en',
            { id: findParentFolder?.id }
          )
        );

    }catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, user?.language));
    }
  }

//Rename Folder
  async renameFolder(req, res) {
    try {
      const user = req?.user
      const { body } = req;

      const folderRecord = await this.folderDbService.findOne({
        where: { id: req.params.id, is_active: true, is_deleted: false },
        relations: ["sub_folder"]
      });

      if (!folderRecord) {
        throw new CustomError({ code: 11002, source: 'Folder' });
      }

      if(folderRecord && folderRecord.is_freezed){
        throw new CustomError({code:110047,source:"Document"})
      }

      const oldFolderPath = folderRecord.folder_path;
      const parentPath = oldFolderPath.substring(0, oldFolderPath.lastIndexOf("/"));
      const pathName = `${parentPath}/${body.folder_name}`;

      const fullPath = path.join(this.basePath, oldFolderPath);
      const newPath = path.join(this.basePath, pathName);

      await fs.renameSync(fullPath, newPath);
      // await this.sambaService.renameFile(fullPath,newPath);
      const folderUpdate = new Folder().bind({
        id: folderRecord.id,
        folder_name: body.folder_name,
        folder_path: pathName,
        updated_by: user.id,
      });

      await this.folderDbService.save(folderUpdate);

      const updateFolderPaths = async (folder) => {
        const subPath = folder.folder_path.replace(oldFolderPath, pathName);

        const folderUpdate = new Folder().bind({
          id: folder.id,
          folder_path: subPath,
          updated_by: user.id,
        });
        await this.folderDbService.save(folderUpdate);
        folder.sub_folder?.forEach(updateFolderPaths);
      };

      if (folderRecord.sub_folder?.length) {
        folderRecord.sub_folder.forEach(updateFolderPaths);
      }
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "file_renamed",old_name: folderRecord?.folder_name,new_name:body?.folder_name }, "en"
      )     

      // const action = `<b>File renamed</b> from <b>${folderRecord?.folder_name}</b> to <b>${body?.folder_name}</b>`;
      this.eventEmitter.emit("event.data.audit", {
        action:audit_message["message"],
        created_by: user.id,
        audit_type: folderRecord.entity_type,
        folder: req?.params.id,
        file_number:folderRecord?.file_number,
        folder_name: body?.folder_name,
        color_code:audit_message["color_code"]
      });
      const folderRecordUpdated = await this.folderDbService.findOne({
        where: { id: req.params.id, is_active: true, is_deleted: false },
        relations: ["sub_folder", "parent"],
        depth: 0,
      });
      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "rename", source: "Folder" }, "en", folderRecordUpdated)
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async renameDocument(req, res) {
    try {
      const user = req?.user
      const { body } = req;

      const folderRecord = await this.folderDbService.findOne({
        where: { id: req.params.id,entity_type:EntityType?.DOCUMENT ,is_active: true, is_deleted: false }, relations: ["sub_folder","parent"] 
      });

      if (!folderRecord) {
        throw new CustomError({ code: 11002, source: 'Folder' });
      }

      if(folderRecord && folderRecord.is_freezed){
        throw new CustomError({code:110047,source:"Document"})
      }
      
      const existingFolder = await this.folderDbService.findOne({
        where: {
            display_folder_name: body.folder_name,
            parent: folderRecord?.parent ? { id: folderRecord?.parent?.id } : null,
            is_active: true,
            is_deleted: false,
            entity_type:EntityType?.DOCUMENT
        }
      });

      if (existingFolder && existingFolder.folder_name) {
        throw new CustomError({
            code: 110031,
            source: "Document"
        });
      }

      //SAMBA
      // const oldPath = folderRecord.folder_path;
      // let date = getFormattedDate();
      // // const parentPath = oldFolderPath.substring(0, oldFolderPath.lastIndexOf("/"));
      // const { dir, name, ext } = path.parse(folderRecord.folder_path);
      // const newPath = `${dir}/${date}-${body.folder_name}`;

      //FS
      const oldPath = path.join(this.basePath,folderRecord.folder_path);
      let date = getFormattedDate();
      const { dir, name, ext } = path.parse(folderRecord.folder_path);
      const new_path = `${dir}/${date}-${body.folder_name}`;
      const newPath = path.join(this.basePath, new_path);

      //FS
      await fs.renameSync(oldPath, newPath);

      //SAMBA
      // await this.sambaService.renameFile(oldPath,newPath);
      const folderUpdate = new Folder().bind({
        id: folderRecord.id,
        folder_name:`${date}-${body.folder_name}`,
        display_folder_name:`${body.folder_name}`,
        folder_path: new_path,
        updated_by: user.id,
      });

      const folderRecordUpdated = await this.folderDbService.save(folderUpdate);
      await this.markedPageService.renameFile(folderRecord.id, body.folder_name);

      // const action = `<b>Document renamed</b> from <b>${folderRecord?.display_folder_name}</b> to <b>${body?.folder_name}</b>`;
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "file_renamed",old_name: folderRecord?.display_folder_name,new_name:body?.folder_name }, "en"
      )     
      this.eventEmitter.emit("event.data.audit", {
        action:audit_message["message"],
        created_by: user.id,
        audit_type: folderRecord.entity_type,
        folder: req?.params.id,
        file_number:folderRecord?.file_number,
        folder_name: body?.folder_name,
        color_code:audit_message["color_code"]
      });
      let renamedFolder = await this.folderDbService.find({ where: { id: folderRecord.id }, relations: ["structure","default_entity_setting","parent"] })

      return res.status(200).send(
        this.i18n.handleSuccess({ actions: "rename", source: "Document" }, "en",renamedFolder)
      );
    } catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async folderProperties(req, res) {
    const user = req?.user;
    try {
      const { body, params } = req;

      const folder = await this.folderDbService.findOne({ where: { id: params.id, is_active: true, is_deleted: false } })

      if (!folder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }

      if (folder && folder.is_freezed) {
        throw new CustomError({ code: 110047, source: "Folder" });
      }

      let folderBind = new Folder().bind({
        id: params.id,
        folder_properties: body?.folder_properties,
        updated_by: user?.id
      })

      await this.folderDbService.save(folderBind);
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "properties_updated",folder_name :folder.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name,folderOrDocument:folder.entity_type === EntityType.DOCUMENT ? 'Document' : 'Folder' }, "en"
      )    
      // const action = `<b>${folder.entity_type === EntityType.DOCUMENT ? 'Document' : 'Folder'} properties updated</b> for <b>${folder.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name}</b>`
      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by: user,
        audit_type: folder.entity_type,
        folder: folder.id,
        file_number:folder?.file_number,
        folder_name: folder.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name,
        color_code:audit_message["color_code"]
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "update", source: "Folder" },
            user?.language,
            folder
          )
        );
    }
    catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, user?.language));
    }
  }

  async createTempFolder(req, res): Promise<any> {
    try {
      const { folder_name, parent_id, entity_type } = req.body;

      const created_by = req?.user?.id;

      if (entity_type === EntityType?.DOCUMENT && (!req?.files || req?.files.length === 0)) {
        throw new Error("Files required")
      }

      let defaultEntity = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:entity_type,is_active:true,is_deleted:false}})

      let parentFolder;
      if (parent_id) {
        parentFolder = await this.folderDbService.findOne({
          where: { id: parent_id, is_active: true, is_deleted: false },
        });

        if (!parentFolder) {
          throw new CustomError({
            code: 11002,
            source: "Folder"
          });
        }
      }


      // Generate folder ID and create entity
      let savedFolder;
      if (entity_type === EntityType?.FOLDER) {
        const folderBind = new Folder().bind({
          folder_name: folder_name,
          entity_type: entity_type,
          folder_path: parentFolder ? path.join(parentFolder?.folder_path, folder_name) : folder_name,
          parent: parent_id ? new Folder().bind({ id: parent_id }) : null,
          is_root: parent_id === null,
          sub_folder_count: 0,
          created_by: created_by,
          is_manual: true,
          default_entity_setting: new DefaultEntitySettingsTable().bind({id:defaultEntity?.id})
        });
        savedFolder = await this.folderDbService.saveMultiple([folderBind]);
        const folderPath = parent_id ? `/${parentFolder?.folder_path}/${folder_name}` : `/${folder_name}`
        fs.mkdirSync(path.join(this.basePath,folderPath), { recursive: true });
        // const isExist = await this.sambaService.folderExists(folderPath);
        // if (!isExist) {
          // fs.mkdirSync(root_path, { recursive: true });
          // await this.sambaService.createDirectory(folderPath);
        // }
      } else {
        let documentBind = [];
        let date = getFormattedDate();
        for (let i = 0; i < req?.files.length; i++) {
          let obj = req?.files[i];
          documentBind.push(new Folder().bind({
            folder_name: `${date}-${obj.originalname}`,
            entity_type: EntityType?.DOCUMENT,
            folder_path: parentFolder ? path.join(parentFolder?.folder_path,`${date}-${obj.originalname}`) : `${date}-${obj.originalname}`,
            parent: parent_id ? new Folder().bind({ id: parent_id }) : null,
            created_by: req?.user?.id,
            is_manual: true,
            default_entity_setting: new DefaultEntitySettingsTable().bind({id:defaultEntity?.id})
          }))
          const folderPath = parent_id ? path.join(this.basePath, `/${parentFolder?.folder_path}/${date}-${obj.originalname}`) : path.join(this.basePath,`${date}-${obj.originalname}`)
          await fs.writeFileSync(folderPath, Buffer.from(obj.buffer));
        }
        savedFolder = await this.folderDbService.saveMultiple(documentBind);
      }
      if (parent_id) {
        let parentFolderBind = new Folder().bind({
          id: parentFolder?.id,
          sub_folder_count: parentFolder.sub_folder_count + savedFolder?.length,
          updated_by: created_by,
        });
        await this.folderDbService.save(parentFolderBind);
      }

      const successMessage = req?.files && req.files.length > 0 
      ? this.i18n.handleSuccess({ actions: "imported", source: "Folder" }, 'en', savedFolder) 
      : this.i18n.handleSuccess({ actions: "create", source: "Folder" }, 'en', savedFolder);

    return res.status(200).send(successMessage);
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
    }
  }

  async createManualFolder(req, res): Promise<any> {
    try {
      const { folder_name, parent_id, entity_type,structure,entity_setting } = req.body;

      const created_by = req?.user?.id;

      if (entity_type === EntityType?.DOCUMENT && (!req?.files || req?.files.length === 0)) {
        throw new Error("Files required")
      }

      let defaultEntity = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:entity_type,is_active:true,is_deleted:false}})

      let parentFolder;
      if (parent_id) {
        parentFolder = await this.folderDbService.findOne({
          where: { id: parent_id, is_active: true, is_deleted: false },
          relations:['structure']
        });

        if(parentFolder && parentFolder.is_freezed){
          throw new CustomError({code:110047,source:"Folder"})
        }

        if (!parentFolder) {
          throw new CustomError({
            code: 11002,
            source: "Folder"
          });
        }
      }

      // **Check if folder with the same name already exists under the same parent**
      if(folder_name) {
        const existingFolder = await this.folderDbService.findOne({
          where: {
              folder_name: folder_name,
              parent: parent_id ? { id: parent_id } : null,
              is_active: true,
              is_deleted: false
          }
        });
  
        if (existingFolder && existingFolder.folder_name == folder_name && existingFolder.entity_type === entity_type) {
          throw new CustomError({
              code: 110031,
              source: "Folder"
          });
        }
  
      }
      
     
      // Generate folder ID and create entity
      let savedFolder;
      if (entity_type === EntityType?.FOLDER) {
        const entity = await this.entitySettingsTableDbService.findOne({
          where: {
            structure: {
              id: structure,
            },
            is_active: true,
            entity_type:EntityType.FOLDER
          }
        });
        const folderBind = new Folder().bind({
          folder_name: folder_name,
          structure:structure,
          entity_type: entity_type,
          file_number: parentFolder?.file_number,
          folder_path: parentFolder ? path.join(parentFolder?.folder_path, folder_name) : folder_name,
          parent: parent_id ? new Folder().bind({ id: parent_id }) : null,
          is_root: parent_id === null,
          sub_folder_count: 0,
          created_by: created_by,
          is_manual: true,
          entity_setting:new EntitySettingsTable().bind({id:entity?.id}),
          folder_properties: {
            folder_type: entity?.name,
            folder_description: entity?.description
          },
          // default_entity_setting: new DefaultEntitySettingsTable().bind({id:defaultEntity?.id})
        });
        // savedFolder = await this.folderDbService.saveMultiple([folderBind]);
        const saveFolder = await this.folderDbService.saveMultiple([folderBind]);
        for (const folder of saveFolder) {
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "folder_created",
              folder_name :folder.folder_name}, "en"
          )     
          // const action = `<b>Folder created: ${folder.folder_name}</b>`
          this.eventEmitter.emit('event.data.audit', {
            action: audit_message["message"],
            created_by: req?.user?.id,
            audit_type: folder.entity_type,
            folder: folder.id,
            file_number:folder?.file_number,
            folder_name: folder?.folder_name,
            color_code:audit_message["color_code"]
          });
        }
        const folderIds = saveFolder.map(folder => folder.id);
        savedFolder = await this.folderDbService.find({ where: { id: In(folderIds) }, relations: ["structure","default_entity_setting","parent"] })
        const folderPath = parent_id ? `${parentFolder?.folder_path}/${folder_name}` : folder_name
        fs.mkdirSync(path.join(this.basePath,folderPath), { recursive: true });

        let root_id = await this.folderDbService.findOne({ where: { file_number: parentFolder.file_number, is_root: true } })
        let rootFolderBind = new Folder().bind({
          id: root_id?.id,
          updated_by: created_by,
        });
        await this.folderDbService.save(rootFolderBind);
        // const isExist = await this.sambaService.folderExists(folderPath);
        // if (!isExist) {
          // fs.mkdirSync(root_path, { recursive: true });
          // await this.sambaService.createDirectory(folderPath);
        // }
      } else {
        const entity = await this.entitySettingsTableDbService.findOne({
          where: {
            id: entity_setting,
            is_active: true,
            entity_type:EntityType.DOCUMENT
          }
        });
        let saveFolder = [];
        let date = getFormattedDate();

        for (let i = 0; i < req?.files.length; i++) {
          let obj = req?.files[i];
          // const newUUID = randomUUID();
          const tempId=randomUUID();

          commonService.pythonProcess(obj, tempId, parentFolder?.file_number);

          // const { dir:dir1, name:name1, ext:ext1 } = path.parse(obj.originalname); 
          const existingFile = await this.folderDbService.findOne({
            where: {
              display_folder_name: obj.originalname,
              parent: parent_id ? { id: parent_id } : null,
              is_active: true,
              is_deleted: false
            }
          });
          if (existingFile) {
            throw new CustomError({code: 110031,  source: "Document" });
          }
          let formated_file_name = obj.originalname.replace(/[^a-zA-Z0-9.]+/g, '_').replace(/^_+|_+$/g, '');
          let documentBind = new Folder().bind({
            display_folder_name:obj.originalname,
            folder_name: `${date}-${formated_file_name}`,
            entity_type: EntityType?.DOCUMENT,
            folder_path: parentFolder ? path.join(parentFolder?.folder_path,`${date}-${formated_file_name}`) : `${date}-${formated_file_name}`,
            parent: parent_id ? new Folder().bind({ id: parent_id }) : null,
            created_by: req?.user?.id,
            is_manual: true,
            temp_id:tempId,
            entity_setting: new EntitySettingsTable().bind({id:entity?.id}),
            folder_properties: {
              document_type: entity?.name,
              document_description: entity?.description
            },
            file_number: parentFolder?.file_number || null,
            structure:parentFolder?.structure?.id || null
          })
          // const folderPath = parent_id ? path.join(this.basePath, `/${parentFolder?.folder_path}/${date}-${obj.originalname}`) : path.join(this.basePath,`${date}-${obj.originalname}`)
          // await this.sambaService.writeFile(folderPath,Buffer.from(obj?.buffer)) 
          const folderPath = parent_id ? `/${parentFolder?.folder_path}/${date}-${formated_file_name}` : `${date}-${formated_file_name}`;
          await fs.writeFileSync(path.join(this.basePath, folderPath), Buffer.from(obj.buffer));

          // const { dir, name, ext } = path.parse(folderPath);
          // await this.sambaService.writeFile(`${dir}`,`${name}${ext}`,Buffer.from(obj?.buffer))
          let save_document = await this.folderDbService.save(documentBind);
          saveFolder.push(save_document)
          let root_id = await this.folderDbService.findOne({ where: { file_number: parentFolder.file_number, is_root: true } })
          await this.markedPageService.uploadFileToSplit(obj,save_document?.id,root_id);
        }
        const folderIds = saveFolder.map(folder => folder.id);
        savedFolder = await this.folderDbService.find({ where: { id: In(folderIds) }, relations: ["structure","default_entity_setting","parent"] })

        for (const folder of savedFolder) {
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "document_created",
              folder_name :folder.folder_name}, "en"
          )     
          // const action = `<b>Document created: ${folder?.display_folder_name}</b>`
          this.eventEmitter.emit('event.data.audit', {
            action: audit_message["message"],
            created_by: req?.user?.id,
            audit_type: folder.entity_type,
            folder: folder.id,
            file_number:folder?.file_number,
            folder_name: folder?.display_folder_name,
            color_code:audit_message["color_code"]
          });
        }
      }
      if (parent_id) {
        let parentFolderBind = new Folder().bind({
          id: parentFolder?.id,
          sub_folder_count: parentFolder.sub_folder_count + savedFolder?.length,
          updated_by: created_by,
        });
        await this.folderDbService.save(parentFolderBind);
      }

      const successMessage = req?.files && req.files.length > 0 
      ? this.i18n.handleSuccess({ actions: "imported", source: "Folder" }, 'en', savedFolder) 
      : this.i18n.handleSuccess({ actions: "create", source: "Folder" }, 'en', savedFolder);

    return res.status(200).send(successMessage);
    } 
    catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
    }
  }

  // async moveFileOrFolder(req, res) {
  //   try {
  //     const { folders, parent_id } = req?.body;
  //     const created_by = req?.user?.id;


  //     let findFolder;
  //     if (parent_id) {
  //       findFolder = await this.folderDbService.findOne(
  //         {
  //           where: {
  //             id: parent_id, is_active: true, is_deleted: false
  //           },
  //           relations: ['parent']
  //         }
  //       )
  //       if (!findFolder) {
  //         throw new CustomError({
  //           code: 11002,
  //           source: "Folder"
  //         });
  //       }
  //     }


  //     const findFolders = await this.folderDbService.find({ where: { id: In(folders) }, relations: ["sub_folder", 'parent'] })

  //     const invalidFolderIds = folders.filter(id => !findFolders.map(i => i.id).includes(id));
  //     if (invalidFolderIds.length) {
  //       throw new Error(`Invalid File/Folder are ${invalidFolderIds}`);
  //     }
  //     // const moveFolders = async (
  //     //   folderData: any,
  //     // ) => {
  //     //   const movePath = parent_id ? `${findFolder?.folder_name}/${folderData?.folder_name}` : `${folderData?.folder_name}`
  //     //   const destPath = path.join(this.basePath,movePath)
  //     //   const sourcePath = path.join(this.basePath,folderData?.folder_path)
  //     //   await fs.renameSync(sourcePath, destPath);
  //     //   return new Folder().bind({
  //     //     id:folderData?.id,
  //     //     folder_path:movePath,
  //     //     parent: parent_id ? new Folder().bind({id:parent_id}) : null,
  //     //     updated_by:created_by
  //     //   })
  //     //   if (folderData.sub_folder && folderData.sub_folder.length > 0) {
  //     //     for (const child of folderData.sub_folder) {
  //     //       await moveFolders(child);
  //     //     }
  //     //   }
  //     // }
  //     // let folderBinded = await Promise.all(findFolders.map(async key=>{
  //     //   this.moveFolders(key)
  //     // }))
  //     const moveFolders = async (folderData: any, parent_id?: string, is_child?: boolean) => {
  //       let movePath;
  //       if (is_child) {
  //         movePath = parent_id
  //           ? `${folderData?.parent?.folder_path}/${folderData?.folder_name}`
  //           : `${folderData?.folder_name}`;
  //       } else {
  //         if (findFolder?.parent?.folder_path) {
  //           movePath = parent_id
  //             ? `${findFolder?.parent?.folder_path}/${findFolder?.folder_name}/${folderData?.folder_name}`
  //             : `${folderData?.folder_name}`;
  //         } else {
  //           movePath = parent_id
  //             ? `${findFolder?.folder_name}/${folderData?.folder_name}`
  //             : `${folderData?.folder_name}`;
  //         }
  //         const destPath = path.join(this.basePath, movePath);
  //         const sourcePath = path.join(this.basePath, folderData?.folder_path);
  //         // Move the folder
  //         // fs.renameSync(sourcePath, destPath);
  //         if (fs.existsSync(destPath)) {
  //           fs.rmSync(destPath, { recursive: true, force: true });
  //         }
  //         fs.renameSync(sourcePath, destPath);
  //       }
  //       // Create a Folder instance and bind data
  //       const folderBinded = new Folder().bind({
  //         id: folderData?.id,
  //         folder_path: movePath,
  //         parent: parent_id ? new Folder().bind({ id: parent_id }) : null,
  //         updated_by: created_by,
  //       });
  //       const folder = await this.folderDbService.save(folderBinded);

  //       const findFolders = await this.folderDbService.findOne({ where: { id: folderData?.id }, relations: ["sub_folder", 'parent'] })

  //       // Recursively process subfolders
  //       if (findFolders.sub_folder && findFolders.sub_folder.length > 0) {
  //         for (const child of findFolders.sub_folder) {
  //           await moveFolders(child, findFolders.id, true);
  //         }
  //       }

  //       return folder;
  //     };

  //     const folderMoved = await Promise.all(
  //       findFolders.map((key) => {
  //         return moveFolders(key, parent_id)
  //       })
  //     );

  //     //Parent count
  //     if (parent_id) {
  //       const parentBind = new Folder().bind({
  //         id: parent_id,
  //         sub_folder_count: findFolder?.sub_folder_count + folders.length,
  //         updated_by: created_by
  //       })
  //       await this.folderDbService.save(parentBind)
  //     }

  //     for(const folder of findFolders) {
  //       const action = ` ${folder.folder_name} ${folder.entity_type === 'document' ? 'file' : 'folder'} moved to ${findFolder.folder_name}`
  //       this.eventEmitter.emit('event.data.audit', {
  //         action: action,
  //         created_by: created_by,
  //         audit_type: folder.entity_type,
  //         folder: folder.id,
  //       });
  //     }

  //     return res
  //       .status(200)
  //       .send(
  //         this.i18n.handleSuccess(
  //           { actions: "paste", source: "Folder" },
  //           'en',
  //           folderMoved
  //         )
  //       );
  //   } catch (error) {
  //     return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
  //   }
  // }

  async moveFileOrFolder(req, res) {
    try {
      const { folders, parent_id } = req?.body;
      const created_by = req?.user?.id;

      let findFolder;
      let folderStructure;
      if (parent_id) {
        findFolder = await this.folderDbService.findOne({ where: { id: parent_id, is_active: true, is_deleted: false }, 
          relations: [
            "folder_type",
            "structure",
            "structure.sub_folder"
          ],
        })

        if(findFolder && findFolder.is_freezed){
          throw new CustomError({code:110047,source:"Folder"})
        }
        folderStructure = findFolder?.structure
        if (!findFolder) {
          throw new CustomError({
            code: 11002,
            source: "Folder"
          });
        }
      }
      const findFolders = await this.folderDbService.find({ where: { id: In(folders) }, relations: ["structure","entity_setting", "entity_setting.structure", "entity_setting.structure.sub_folder", "parent"] })

      for (const folder of findFolders) {
        if (parent_id === folder.parent?.id) {
          throw new CustomError({
            code: 110042,
            source: folder.entity_type === EntityType.DOCUMENT ? "document" : "folder"
          });
        }
      }
      const invalidFolderIds = folders.filter(id => !findFolders.map(i => i.id).includes(id));
      if (invalidFolderIds.length) {
        throw new Error(`Invalid Folder/Document are ${invalidFolderIds}`);
      }
      let marked_pages: any[] = [];
      for(let folder of findFolders) {
        if (folder.entity_type === EntityType.FOLDER) {
          const structure = folder.structure
          const isPathValid = folderStructure?.sub_folder.some(sub => sub.id === structure.id);
          if (!isPathValid) {
            throw new CustomError({ code: 110036, source: folder?.structure?.folder_name })
          }
        } else if (folder.entity_type === EntityType.DOCUMENT && folder.is_manual === false) {
          if (folder.entity_setting.structure.folder_name !== folderStructure.folder_name) {
            throw new CustomError({ code: 110035, source: folder.entity_setting?.name })
          }
        }
        const decentFolders = await this.folderDbService.findDescendantsTree(folder)
        if (decentFolders.entity_type === EntityType.DOCUMENT) {
          marked_pages.push(...await this.markedPageDbService.find({where: { folder: { id: decentFolders.id } }}))
        }
        let subFolder = decentFolders.sub_folder[0]
        while (subFolder) {
          if(subFolder.entity_type === EntityType.DOCUMENT) {
            marked_pages.push(...await this.markedPageDbService.find({where: { folder: { id: subFolder.id } }}))
          }
          subFolder = subFolder.sub_folder[0]
        }
        await this.markedPageService.updateOldFolderPageCount(folder.parent.id,marked_pages.length)
      }
      
      const moveFolders = async (folderData: any, parent_id?: string, is_child?: boolean) => {
        let movePath;
        let redact_document_path;
        let redact_with_annotations;
        let annotations_document_path;
        if (is_child) {
          movePath = parent_id
            ? `${folderData?.parent?.folder_path}/${folderData?.folder_name}`
            : `${folderData?.folder_name}`;
            if (folderData?.entity_type == EntityType?.DOCUMENT) {
              if (folderData.redact_document_path) {
                let baseName = path.basename(folderData.redact_document_path);
                redact_document_path = parent_id
                  ? `${folderData?.parent?.folder_path}/${baseName}`
                  : `${baseName}`;
              }
              if (folderData.redact_with_annotations) {
                let baseName = path.basename(folderData.redact_with_annotations);
                redact_with_annotations = parent_id
                  ? `${folderData?.parent?.folder_path}/${baseName}`
                  : `${baseName}`;
              }
              if (folderData.annotations_document_path) {
                let baseName = path.basename(folderData.annotations_document_path);
                annotations_document_path = parent_id
                  ? `${folderData?.parent?.folder_path}/${baseName}`
                  : `${baseName}`;
              }
            }
        } else {
          let maxCopyNumber = 0;
          let fileExists = false;

          const { name: newBaseName, ext: newExt } = path.parse(folderData.entity_type == EntityType.FOLDER ? folderData.folder_name : folderData.display_folder_name);

          const baseNameOnly = newBaseName.split('-copy_')[0];
          findFolder.sub_folder.forEach(folder => {
            const { name: existingBaseName, ext: existingExt } = path.parse(folder.entity_type == EntityType.FOLDER ? folder.folder_name : folder.display_folder_name);

            if (existingBaseName === newBaseName) {
              fileExists = true;
            }
            if (existingBaseName.startsWith(`${baseNameOnly}-copy_`)) {
              const match = existingBaseName.match(/-copy_(\d+)$/);
              if (match) {
                const copyNumber = parseInt(match[1], 10);
                maxCopyNumber = Math.max(maxCopyNumber, copyNumber);
              }
            }
          });
          if (fileExists) { 
            const count = maxCopyNumber + 1;
            if(folderData?.folder_name?.includes('copy_') || folderData?.display_folder_name?.includes('copy_')) {
              folderData.folder_name = folderData?.folder_name?.replace(/(\d+)(?=\.\w+$|$)/, count);
              if(folderData?.entity_type == EntityType?.DOCUMENT) {
                folderData.display_folder_name = folderData?.display_folder_name?.replace(/(\d+)(?=\.\w+$|$)/, count);
              }
            } else {
              if(folderData?.entity_type == EntityType?.FOLDER) {
                folderData.folder_name = `${folderData?.folder_name}-copy_${count}`
              } else {
                const { dir, name, ext } = path.parse(folderData?.folder_name);
                folderData.folder_name = `${name}-copy_${count}${ext}`;
                if(folderData?.entity_type == EntityType?.DOCUMENT) {
                  const { dir, name, ext } = path.parse(folderData?.display_folder_name);
                  folderData.display_folder_name = `${name}-copy_${count}${ext}`;
                }
              }
            }
          }
          if (findFolder?.parent?.folder_path) {
            movePath = parent_id
              ? `${findFolder?.parent?.folder_path}/${findFolder?.folder_name}/${folderData?.folder_name}`
              : `${folderData?.folder_name}`;
          } else {
            movePath = parent_id
              ? `${findFolder?.folder_path}/${folderData?.folder_name}`
              : `${folderData?.folder_name}`;
          }
          if (folderData.entity_type == EntityType.DOCUMENT) {
            if (folderData.redact_document_path) {
              if (findFolder?.parent?.folder_path){

                let baseName = path.basename(folderData.redact_document_path);
                redact_document_path = parent_id
                ? `${findFolder?.parent?.folder_path}/${baseName}`
                : `${baseName}`;
              } else {
                let baseName = path.basename(folderData.redact_document_path);
                redact_document_path = parent_id
                  ? `${findFolder?.folder_path}/${baseName}`
                  : `${baseName}`;
              }
              let source_path = path.join(this.basePath, folderData?.redact_document_path);
              let dest_path = path.join(this.basePath, redact_document_path);
              if (fs.existsSync(source_path)) {
                fs.renameSync(source_path, dest_path);
              }
            }
            if (folderData.redact_with_annotations) {
              if (findFolder?.parent?.folder_path) {

                let baseName = path.basename(folderData.redact_with_annotations);

                redact_with_annotations = parent_id
                ? `${findFolder?.parent?.folder_path}/${baseName}`
                : `${baseName}`;
              } else {
                let baseName = path.basename(folderData.redact_with_annotations);
                redact_with_annotations = parent_id
                  ? `${findFolder?.folder_path}/${baseName}`
                  : `${baseName}`;
              }
              let source_path = path.join(this.basePath, folderData?.redact_with_annotations);
              let dest_path = path.join(this.basePath, redact_with_annotations);
              if (fs.existsSync(source_path)) {
                fs.renameSync(source_path, dest_path);
              }
            }
            if (folderData.annotations_document_path) {
              if (findFolder?.parent?.folder_path) {

                let baseName = path.basename(folderData.annotations_document_path);
                annotations_document_path = parent_id
                ? `${findFolder?.parent?.folder_path}/${baseName}`
                : `${baseName}`;
              } else{
                let baseName = path.basename(folderData.annotations_document_path);
                annotations_document_path = parent_id
                  ? `${findFolder?.folder_path}/${baseName}`
                  : `${baseName}`;
              }
              let source_path = path.join(this.basePath, folderData?.annotations_document_path);
              let dest_path = path.join(this.basePath, annotations_document_path);
              if (fs.existsSync(source_path)) {
                fs.renameSync(source_path, dest_path);
              }
            }
          }
          const destPath = path.join(this.basePath, movePath);
          const sourcePath = path.join(this.basePath, folderData?.folder_path);
          // await this.sambaService.renameFile(folderData?.folder_path,movePath);
          // Move the folder
          fs.renameSync(sourcePath, destPath);
          if (folderData.parent) {
            const parentFolder = new Folder().bind({
              id: folderData?.parent?.id,
              sub_folder_count: folderData?.parent?.sub_folder_count - 1,
            })
            await this.folderDbService.save(parentFolder);
          }
        }
        // Create a Folder instance and bind data
        const folderBinded = new Folder().bind({
          id: folderData?.id,
          folder_path: movePath,
          folder_name: folderData?.folder_name,
          display_folder_name: folderData?.display_folder_name || null,
          parent: parent_id ? new Folder().bind({ id: parent_id }) : null,
          updated_by: created_by,
          redact_document_path: redact_document_path || null,
          redact_with_annotations: redact_with_annotations || null,
          annotations_document_path: annotations_document_path || null,
          file_number: parent_id ? findFolder?.file_number : folderData?.file_number,
          file_name: parent_id ? findFolder?.file_name : folderData?.file_name,
          sub_claim_number: folderData?.sub_claim_number,
          temp_id: folderData?.temp_id || null,
        });
        const folder = await this.folderDbService.save(folderBinded);

        const findFolders = await this.folderDbService.findOne({ where: { id: folderData?.id }, relations: ["sub_folder", 'parent'] })

        // Recursively process subfolders
        if (findFolders.sub_folder && findFolders.sub_folder.length > 0) {
          for (const child of findFolders.sub_folder) {
            await moveFolders(child, findFolders.id, true);
          }
        }

        return folder;
      };

      const folderMoved = await Promise.all(
        findFolders.map((key) => {
          return moveFolders(key, parent_id)
        })
      );

      await this.markedPageService.updatePageCount(parent_id,marked_pages.length)

      //Parent count
      if (parent_id) {
        const parentBind = new Folder().bind({
          id: parent_id,
          sub_folder_count: findFolder?.sub_folder_count + folders.length,
          updated_by: created_by
        })
        await this.folderDbService.save(parentBind)
      }
      

      for(const folder of findFolders) {
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "doc_or_folder_moved",entity_name:folder.entity_type === 'document' ? 'Document' : 'Folder'}, "en"
        )     
        // const action = `<b>${folder.entity_type === 'document' ? 'Document' : 'Folder'} moved</b>`
        this.eventEmitter.emit('event.data.audit', {
          action: audit_message["message"],
          created_by: created_by,
          audit_type: folder.entity_type,
          folder: folder.id,
          file_number:folder?.file_number,
          folder_name: folder.entity_type === EntityType.DOCUMENT ? folder.display_folder_name :  folder.folder_name,
          color_code:audit_message["color_code"]
        });
      }
      const updatedFolders = await this.folderDbService.find({ where: { id: In(folders) }, relations: ["structure","entity_setting", "entity_setting.structure", "entity_setting.structure.sub_folder", "sub_folder", "sub_folder.sub_folder", "parent"] })

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "paste", source: "Folder/Document" },
            'en',
            updatedFolders
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
    }
  }

  // async copyFileOrFolder1(req,res) {
  //   try {
  //     const { folders, parent_id } = req?.body;
  //     const created_by = req?.user?.id;


  //     let findFolder;
  //     let folderStructure;
  //     let rootFolder;
  //     if (parent_id) {
  //       findFolder = await this.folderDbService.findOne({ where: { id: parent_id, is_active: true, is_deleted: false },
  //         relations: [
  //           "folder_type",
  //           "structure",
  //           "structure.sub_folder"
  //         ],
  //       })
  //       folderStructure = findFolder?.structure
  //       rootFolder = await this.folderDbService.findOne({ where: { claim_number: findFolder.claim_number, is_root: true } })
  //       if (!findFolder) {
  //         throw new CustomError({
  //           code: 11002,
  //           message: "Folder"
  //         });
  //       }
  //     }


  //     const findFolders = await this.folderDbService.find({ where: { id: In(folders) }, relations: ["sub_folder", 'parent','entity_setting', 'entity_setting.structure', 'entity_setting.structure.sub_folder', 'structure'] })

  //     const invalidFolderIds = folders.filter(id => !findFolders.map(i => i.id).includes(id));
  //     if (invalidFolderIds.length) {
  //       throw new Error(`Invalid Folder/Document are ${invalidFolderIds}`);
  //     }

  //     for(let folder of findFolders) {
  //       if (folder.entity_type === EntityType.FOLDER) {
  //         const structure = folder.structure
  //         const isPathValid = folderStructure?.sub_folder.some(sub => sub.id === structure.id);
  //         if (!isPathValid) {
  //           throw new CustomError({ code: 110036, source: folder?.structure?.folder_name })
  //         }
  //       } else if (folder.entity_type === EntityType.DOCUMENT && folder.is_manual === false) {
  //         if (folder.entity_setting.structure.folder_name !== folderStructure.folder_name) {
  //           throw new CustomError({ code: 110035, source: folder.entity_setting?.name })
  //         }
  //       }
  //     }


  //     let actual_count = findFolder?.sub_folder_count;
  //     const copyFolders = async (folderData: any, parent_id?: string, folder_path?: string, is_child?: boolean) => {
  //       let copyPath;
  //       let date = getFormattedDate();
  //       let redact_document_path;
  //       let redact_with_annotations;
  //       let annotations_document_path;
  //       if (is_child) {
  //         copyPath = parent_id
  //           ? folderData.entity_type == EntityType.DOCUMENT ? `${folder_path}/${date}-${folderData?.display_folder_name}` : `${folder_path}/${folderData?.folder_name}`
  //           : folderData.entity_type == EntityType.DOCUMENT ? `${date}-${folderData?.display_folder_name}` : `${folderData?.folder_name}`;
  //           let dirPath = path.join(__dirname, '../../../', `uploads`);
  //           if (folderData.entity_type === EntityType.FOLDER) {
  //             await this.sambaService.createDirectory(copyPath);
  //           }
  //           if (folderData.entity_type === EntityType.DOCUMENT) {
  //             if (folderData.folder_path) {
  //               const file = await this.sambaService.downloadFile(folderData.folder_path, dirPath);
  //               await this.sambaService.writeFileToFolder(copyPath, file.localPath);
  //             }
  //             if (folderData.redact_document_path) {
  //               const file = await this.sambaService.downloadFile(folderData.redact_document_path, dirPath);
  //               let removeLastPath = copyPath.replace(/\/[^\/]+$/, '')
  //               redact_document_path = path.join(removeLastPath, `redact_document_${folderData?.display_folder_name}`);
  //               await this.sambaService.writeFileToFolder(redact_document_path, file.localPath);
  //             }
  //             if (folderData.redact_with_annotations) {
  //               const file = await this.sambaService.downloadFile(folderData.redact_with_annotations, dirPath);
  //               let removeLastPath = copyPath.replace(/\/[^\/]+$/, '')
  //               redact_with_annotations = path.join(removeLastPath, `redact_with_annotations_${folderData?.display_folder_name}`);
  //               await this.sambaService.writeFileToFolder(copyPath, file.localPath);
  //             }
  //             if (folderData.annotations_document_path) {
  //               const file = await this.sambaService.downloadFile(folderData.annotations_document_path, dirPath);
  //               let removeLastPath = copyPath.replace(/\/[^\/]+$/, '')
  //               annotations_document_path = path.join(removeLastPath, `annotations_document_${folderData?.display_folder_name}`);
  //               await this.sambaService.writeFileToFolder(copyPath, file.localPath);
  //             }
  //           }
  //         } else {
  //           let maxCopyNumber = 0;
  //           let fileExists = false;

  //           const { name: newBaseName, ext: newExt } = path.parse(folderData.entity_type == EntityType.FOLDER ? folderData.folder_name : folderData.display_folder_name);

  //           findFolder.sub_folder.forEach(folder => {
  //             const { name: existingBaseName, ext: existingExt } = path.parse(folder.entity_type == EntityType.FOLDER ? folder.folder_name : folder.display_folder_name);

  //             if (existingBaseName === newBaseName && existingExt === newExt) {
  //               fileExists = true;
  //             }
  //             if (existingBaseName.startsWith(`${newBaseName}-copy_`) && existingExt === newExt) {
  //               const match = existingBaseName.match(/-copy_(\d+)$/);
  //               if (match) {
  //                 const copyNumber = parseInt(match[1], 10);
  //                 maxCopyNumber = Math.max(maxCopyNumber, copyNumber);
  //               }
  //             }
  //           });
  //           if (fileExists) { 
  //             const count = maxCopyNumber + 1;
  //             if(folderData?.folder_name?.includes('copy_') || folderData?.display_folder_name?.includes('copy_')) {
  //               folderData.folder_name = folderData?.folder_name?.replace(/(\d+)(?=\.\w+$|$)/, count);
  //               if(folderData?.entity_type == EntityType?.DOCUMENT) {
  //                 folderData.display_folder_name = folderData?.display_folder_name?.replace(/(\d+)(?=\.\w+$|$)/, count);
  //               }
  //             } else {
  //               if(folderData?.entity_type == EntityType?.FOLDER) {
  //                 folderData.folder_name = `${folderData?.folder_name}-copy_${count}`
  //               } else {
  //                 const { dir, name, ext } = path.parse(folderData?.folder_name);
  //                 folderData.folder_name = `${name}-copy_${count}${ext}`;
  //                 if(folderData?.entity_type == EntityType?.DOCUMENT) {
  //                   const { dir, name, ext } = path.parse(folderData?.display_folder_name);
  //                   folderData.display_folder_name = `${name}-copy_${count}${ext}`;
  //                 }
  //               }
  //             }
  //           }
  //             copyPath = parent_id
  //           ? folderData.entity_type == EntityType.DOCUMENT ? `${findFolder?.folder_path}/${date}-${folderData?.display_folder_name}` : `${findFolder?.folder_path}/${folderData?.folder_name}`
  //           : folderData.entity_type == EntityType.DOCUMENT ? `${date}-${findFolder?.display_folder_name}` : `${findFolder?.folder_name}`;

  //           let dirPath = path.join(__dirname, '../../../', `uploads`);
  //           if (folderData.entity_type === EntityType.FOLDER) {
  //             await this.sambaService.createDirectory(copyPath);
  //           }
  //           if (folderData.entity_type === EntityType.DOCUMENT) {
  //             if (folderData.folder_path) {
  //               const file = await this.sambaService.downloadFile(folderData.folder_path, dirPath);
  //               await this.sambaService.writeFileToFolder(copyPath, file.localPath);
  //             }
  //             if (folderData.redact_document_path) {
  //               const file = await this.sambaService.downloadFile(folderData.redact_document_path, dirPath);
  //               let removeLastPath = copyPath.replace(/\/[^\/]+$/, '')
  //               redact_document_path = path.join(removeLastPath, `redact_document_${folderData?.display_folder_name}`);
  //               await this.sambaService.writeFileToFolder(redact_document_path, file.localPath);
  //             }
  //             if (folderData.redact_with_annotations) {
  //               const file = await this.sambaService.downloadFile(folderData.redact_with_annotations, dirPath);
  //               let removeLastPath = copyPath.replace(/\/[^\/]+$/, '')
  //               redact_with_annotations = path.join(removeLastPath, `redact_with_annotations_${folderData?.display_folder_name}`);
  //               await this.sambaService.writeFileToFolder(redact_with_annotations, file.localPath);
  //             }
  //             if (folderData.annotations_document_path) {
  //               const file = await this.sambaService.downloadFile(folderData.annotations_document_path, dirPath);
  //               let removeLastPath = copyPath.replace(/\/[^\/]+$/, '')
  //               annotations_document_path = path.join(removeLastPath, `annotations_document_${folderData?.display_folder_name}`);
  //               await this.sambaService.writeFileToFolder(annotations_document_path, file.localPath);
  //             }
  //           }
  //       }
  //       // Create a Folder instance and bind data
  //       const folderBinded = new Folder().bind({
  //         folder_name: folderData.entity_type === EntityType.DOCUMENT ? `${date}-${folderData?.display_folder_name}` : folderData.folder_name,
  //         display_folder_name: folderData?.display_folder_name || null,
  //         entity_type: folderData?.entity_type,
  //         folder_path: copyPath,
  //         claim_number: folderData?.claim_number,
  //         sub_claim_number: folderData?.sub_claim_number,
  //         is_root: folderData?.is_root,
  //         folder_properties: folderData?.folder_properties,
  //         parent: parent_id ? new Folder().bind({ id: parent_id }) : null,
  //         entity_setting: folderData?.entity_setting ? new EntitySettingsTable().bind({ id: folderData?.entity_setting?.id }) : null,
  //         is_manual: folderData?.is_manual,
  //         sub_folder_count: folderData?.sub_folder_count,
  //         created_by: created_by,
  //         temp_id: folderData?.temp_id,
  //         redact_document_path: redact_document_path ? redact_document_path : null,
  //         redact_with_annotations: redact_with_annotations ? redact_with_annotations : null,
  //         annotations_document_path: annotations_document_path ? annotations_document_path : null,
  //       })
  //       const folder = await this.folderDbService.save(folderBinded);

  //       if (folderData.entity_type == EntityType.DOCUMENT) {
  //         const marked_pages = await this.markedPageDbService.find({where: { folder: { id: folderData.id } }})
  //         let markedPageBind = []
  //         for (const markedPage of marked_pages) {
  //           markedPageBind.push(
  //             new MarkedPage().bind({
  //               folder: new Folder().bind({ id: folder.id }),
  //               page_number: markedPage.page_number,
  //               page_buffer: markedPage.page_buffer,
  //               page_name: markedPage.page_name,
  //               root_folder: rootFolder.id
  //             })
  //           )
  //         }
  //         this.markedPageService.updatePageCount(folder.id,marked_pages.length,)
  //         await this.markedPageDbService.saveMultiple(markedPageBind);
  //       }

  //       const action = `<b>${folder?.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name} ${folder.entity_type === 'document' ? 'document' : 'folder'}</b> is copied to <b>${findFolder?.folder_name}</b>`
  //       this.eventEmitter.emit('event.data.audit', {
  //         action: action,
  //         created_by: created_by,
  //         audit_type: folder.entity_type,
  //         folder: folder.id,
  //         claim_number: folder?.claim_number,
  //         folder_name: folder?.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name
  //       });

  //       // const findFolders = await this.folderDbService.findOne({ where: { id: folderData?.id },relations:["sub_folder",'parent'] })

  //       // Recursively process subfolders
  //       if (folderData.sub_folder && folderData.sub_folder.length > 0) {
  //         for (const child of folderData.sub_folder) {
  //           await copyFolders(child, folder.id, folder?.folder_path, true);
  //         }
  //       }

  //       return folder;
  //     };

  //     const folderMoved = await Promise.all(
  //       findFolders.map(async (key) => {
  //         const folder = await this.folderDbService.findDescendantsTree(key)
  //         return copyFolders(folder, parent_id)
  //       })
  //     );

  //     //Parent count
  //     if (parent_id) {
  //       const parentBind = new Folder().bind({
  //         id: parent_id,
  //         sub_folder_count: findFolder?.sub_folder_count + folders.length,
  //         updated_by: created_by
  //       })
  //       await this.folderDbService.save(parentBind)
  //     }


  //     return res
  //       .status(200)
  //       .send(
  //         this.i18n.handleSuccess(
  //           { actions: "paste", source: "Folder/Document" },
  //           'en',
  //           folderMoved
  //         )
  //       );
  //   } catch (error) {
  //     return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
  //   }
  // }

  async copyFileOrFolder(req, res) {
    try {
      const { folders, parent_id } = req?.body;
      const created_by = req?.user?.id;


      let findFolder;
      let folderStructure;
      let rootFolder;
      if (parent_id) {
        findFolder = await this.folderDbService.findOne({ where: { id: parent_id, is_active: true, is_deleted: false },
          relations: [
            "folder_type",
            "structure",
            "structure.sub_folder"
          ],
        })

        if(findFolder && findFolder.is_freezed){
          throw new CustomError({code:110047,source:"Folder"})
        }
        folderStructure = findFolder?.structure
        rootFolder = await this.folderDbService.findOne({ where: { file_number: findFolder.file_number, is_root: true } })
        if (!findFolder) {
          throw new CustomError({
            code: 11002,
            source: "Folder"
          });
        }
      }


      const findFolders = await this.folderDbService.find({ where: { id: In(folders) }, relations: ["sub_folder", 'parent','entity_setting', 'entity_setting.structure', 'entity_setting.structure.sub_folder', 'structure'] })

      const invalidFolderIds = folders.filter(id => !findFolders.map(i => i.id).includes(id));
      if (invalidFolderIds.length) {
        throw new Error(`Invalid Folder/Document are ${invalidFolderIds}`);
      }

      for(let folder of findFolders) {
        if (folder.entity_type === EntityType.FOLDER) {
          const structure = folder.structure
          const isPathValid = folderStructure?.sub_folder.some(sub => sub.id === structure.id);
          if (!isPathValid) {
            throw new CustomError({ code: 110036, source: folder?.structure?.folder_name })
          }
        } else if (folder.entity_type === EntityType.DOCUMENT && folder.is_manual === false) {
          if (folder.entity_setting.structure.folder_name !== folderStructure.folder_name) {
            throw new CustomError({ code: 110035, source: folder.entity_setting?.name })
          }
        }
      }


      let actual_count = findFolder?.sub_folder_count;
      const copyFolders = async (folderData: any, parent_id?: string, folder_path?: string, is_child?: boolean) => {
        let copyPath;
        let redact_document_path;
        let redact_with_annotations;
        let annotations_document_path;
        if (is_child) {
          copyPath = parent_id
            ? `${folder_path}/${folderData?.folder_name}`
            : `${folderData?.folder_name}`;
            
            if (folderData.entity_type === EntityType.DOCUMENT) {
              if (folderData.redact_document_path) {
                let baseName = path.basename(folderData.redact_document_path);
                redact_document_path = parent_id
                  ? `${folder_path}/${baseName}`
                  : `${baseName}`;
              }
              if (folderData.redact_with_annotations) {
                let baseName = path.basename(folderData.redact_with_annotations);
                redact_with_annotations = parent_id
                  ? `${folder_path}/${baseName}`
                  : `${baseName}`;
              }
              if (folderData.annotations_document_path) {
                let baseName = path.basename(folderData.annotations_document_path);
                annotations_document_path = parent_id
                  ? `${folder_path}/${baseName}`
                  : `${baseName}`;
              }
            }
          } else {
            let maxCopyNumber = 0;
            let fileExists = false;

            const { name: newBaseName, ext: newExt } = path.parse(folderData.entity_type == EntityType.FOLDER ? folderData.folder_name : folderData.display_folder_name);

            const baseNameOnly = newBaseName.split('-copy_')[0];
            findFolder.sub_folder.forEach(folder => {
              const { name: existingBaseName, ext: existingExt } = path.parse(folder.entity_type == EntityType.FOLDER ? folder.folder_name : folder.display_folder_name);

              if (existingBaseName === newBaseName) {
                fileExists = true;
              }
              if (existingBaseName.startsWith(`${baseNameOnly}-copy_`)) {
                const match = existingBaseName.match(/-copy_(\d+)$/);
                if (match) {
                  const copyNumber = parseInt(match[1], 10);
                  maxCopyNumber = Math.max(maxCopyNumber, copyNumber);
                }
              }
            });
            if (fileExists) { 
              const count = maxCopyNumber + 1;
              if(folderData?.folder_name?.includes('copy_') || folderData?.display_folder_name?.includes('copy_')) {
                folderData.folder_name = folderData?.folder_name?.replace(/(\d+)(?=\.\w+$|$)/, count);
                if(folderData?.entity_type == EntityType?.DOCUMENT) {
                  folderData.display_folder_name = folderData?.display_folder_name?.replace(/(\d+)(?=\.\w+$|$)/, count);
                }
              } else {
                if(folderData?.entity_type == EntityType?.FOLDER) {
                  folderData.folder_name = `${folderData?.folder_name}-copy_${count}`
                } else {
                  const { dir, name, ext } = path.parse(folderData?.folder_name);
                  folderData.folder_name = `${name}-copy_${count}${ext}`;
                  if(folderData?.entity_type == EntityType?.DOCUMENT) {
                    const { dir, name, ext } = path.parse(folderData?.display_folder_name);
                    folderData.display_folder_name = `${name}-copy_${count}${ext}`;
                  }
                }
              }
            }
              copyPath = parent_id
            ? `${findFolder?.folder_path}/${folderData?.folder_name}`
            : `${findFolder?.folder_name}`;
            // ${copyPath}/${baseName}
            if (folderData.entity_type === EntityType.DOCUMENT) {
              if (folderData.redact_document_path) {
                let baseName = path.basename(folderData.redact_document_path);
                if (fileExists) {
                  const { dir, name, ext } = path.parse(baseName)
                  redact_document_path = parent_id
                  ? `${findFolder?.folder_path}/${name}_copy_${maxCopyNumber + 1}${ext}`
                  : `${name}_copy_${maxCopyNumber + 1}${ext}`;
                } else {
                  redact_document_path = parent_id
                  ? `${findFolder?.folder_path}/${baseName}`
                  : `${baseName}`;
                }
                  const sourcePath = path.join(this.basePath, folderData?.redact_document_path);
                  const destPath = path.join(this.basePath, redact_document_path);
                  if (fs.existsSync(sourcePath)) {
                    fs.cpSync(sourcePath, destPath, { recursive: true });
                  }
              }
              if (folderData.redact_with_annotations) {
                let baseName = path.basename(folderData.redact_with_annotations);
                if (fileExists) {
                  const { dir, name, ext } = path.parse(baseName)
                  redact_with_annotations = parent_id
                  ? `${findFolder?.folder_path}/${name}_copy_${maxCopyNumber + 1}${ext}`
                  : `${name}_copy_${maxCopyNumber + 1}${ext}`;
                } else {
                redact_with_annotations = parent_id
                  ? `${findFolder?.folder_path}/${baseName}`
                  : `${baseName}`;
                }
                  const sourcePath = path.join(this.basePath, folderData?.redact_with_annotations);
                  const destPath = path.join(this.basePath, redact_with_annotations);
                  if (fs.existsSync(sourcePath)) {
                    fs.cpSync(sourcePath, destPath, { recursive: true });
                  }
              }
              if (folderData.annotations_document_path) {
                let baseName = path.basename(folderData.annotations_document_path);
                if (fileExists) {
                  const { dir, name, ext } = path.parse(baseName)
                  annotations_document_path = parent_id
                  ? `${findFolder?.folder_path}/${name}_copy_${maxCopyNumber + 1}${ext}`
                  : `${name}_copy_${maxCopyNumber + 1}${ext}`;
                } else {
                annotations_document_path = parent_id
                  ? `${findFolder?.folder_path}/${baseName}`
                  : `${baseName}`;
                }
                  const sourcePath = path.join(this.basePath, folderData?.annotations_document_path);
                  const destPath = path.join(this.basePath, annotations_document_path);
                  if (fs.existsSync(sourcePath)) {
                    fs.cpSync(sourcePath, destPath, { recursive: true });
                  } 
              }
            }
            const destPath = path.join(this.basePath, copyPath);
            const sourcePath = path.join(this.basePath, folderData?.folder_path);
            // if (fs.existsSync(sourcePath)) {
              fs.cpSync(sourcePath, destPath, { recursive: true });
            // }
        }
        // Create a Folder instance and bind data
        const folderBinded = new Folder().bind({
          folder_name: folderData.folder_name,
          display_folder_name: folderData?.display_folder_name || null,
          entity_type: folderData?.entity_type,
          folder_path: copyPath,
          file_number: parent_id ? findFolder?.file_number : folderData?.file_number,
          sub_claim_number: folderData?.sub_claim_number,
          is_root: folderData?.is_root,
          folder_properties: folderData?.folder_properties,
          parent: parent_id ? new Folder().bind({ id: parent_id }) : null,
          entity_setting: folderData?.entity_setting ? new EntitySettingsTable().bind({ id: folderData?.entity_setting?.id }) : null,
          structure: folderData?.structure ? new FolderStructure().bind({ id: folderData?.structure?.id }) : null,
          is_manual: folderData?.is_manual,
          sub_folder_count: folderData?.sub_folder_count,
          created_by: created_by,
          temp_id: folderData?.temp_id,
          redact_document_path: redact_document_path ? redact_document_path : null,
          redact_with_annotations: redact_with_annotations ? redact_with_annotations : null,
          annotations_document_path: annotations_document_path ? annotations_document_path : null,
        })
        const folder = await this.folderDbService.save(folderBinded);

        if (folderData.entity_type == EntityType.DOCUMENT) {
          const marked_pages = await this.markedPageDbService.find({where: { folder: { id: folderData.id } }})
          let markedPageBind = []
          for (const markedPage of marked_pages) {
            markedPageBind.push(
              new MarkedPage().bind({
                folder: new Folder().bind({ id: folder.id }),
                page_number: markedPage.page_number,
                page_buffer: markedPage.page_buffer,
                page_name: markedPage.page_name,
                root_folder: rootFolder.id
              })
            )
          }
          this.markedPageService.updatePageCount(folder.id,marked_pages.length,)
          await this.markedPageDbService.saveMultiple(markedPageBind);
        }
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "doc_or_folder_copied",entity_name:folder.entity_type === 'document' ? 'Document' : 'Folder',folder_name:folder?.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name,dest_folder:findFolder?.folder_name}, "en"
        )     

        // const action = `<b>${folder?.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name} ${folder.entity_type === 'document' ? 'document' : 'folder'}</b> is copied to <b>${findFolder?.folder_name}</b>`
        this.eventEmitter.emit('event.data.audit', {
          action: audit_message["message"],
          created_by: created_by,
          audit_type: folder.entity_type,
          folder: folder.id,
          file_number:folder?.file_number,
          folder_name: folder?.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name,
          color_code:audit_message["color_code"]
        });

        // const findFolders = await this.folderDbService.findOne({ where: { id: folderData?.id },relations:["sub_folder",'parent'] })

        // Recursively process subfolders
        if (folderData.sub_folder && folderData.sub_folder.length > 0) {
          for (const child of folderData.sub_folder) {
            const childFolder = await this.folderDbService.findOne({ where: { id: child.id }, relations: ["sub_folder", 'parent', 'entity_setting', 'entity_setting.structure', 'entity_setting.structure.sub_folder', 'structure'] })
            await copyFolders(childFolder, folder.id, folder?.folder_path, true);
          }
        }

        return folder;
      };

      const folderMoved = await Promise.all(
        findFolders.map(async (key) => {
          const folder = await this.folderDbService.findDescendantsTree(key)
          return copyFolders(folder, parent_id)
        })
      );

      //Parent count
      if (parent_id) {
        const parentBind = new Folder().bind({
          id: parent_id,
          sub_folder_count: findFolder?.sub_folder_count + folders.length,
          updated_by: created_by
        })
        await this.folderDbService.save(parentBind)
      }


      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "paste", source: "Folder/Document" },
            'en',
            folderMoved
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
    }
  }

  async shareFolder(req, res) {
    try {
      const { params } = req;
      const { email, link, message } = req.body

      const folderRecord = await this.folderDbService.findOne({ where: { id: params.id } })
      if (!folderRecord) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }

      if(folderRecord &&  folderRecord.is_freezed){
        throw new CustomError({code:110047,source:"Folder"})
      }

      const folderOrDocument = folderRecord.entity_type === "folder" ? "Folder" : "Document";
      const sharedfolder = await this.mailService.shareFolder(req?.user.account_name, email, message, link, folderOrDocument)
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "doc_or_folder_shared",entity_type:folderRecord.entity_type === 'document' ? 'document' : 'folder',folder_name:folderRecord.entity_type === EntityType.DOCUMENT ? folderRecord?.display_folder_name : folderRecord?.folder_name}, "en"
      )     
      // const action = `<b>${folderRecord.entity_type === EntityType.DOCUMENT ? folderRecord?.display_folder_name : folderRecord?.folder_name} ${folderRecord.entity_type === 'document' ? 'document' : 'folder'}</b> shared`
      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by: req?.user?.id,
        audit_type: folderRecord?.entity_type,
        folder: req?.params?.id,
        file_number:folderRecord?.file_number,
        folder_name: folderRecord.entity_type === EntityType.DOCUMENT ? folderRecord?.display_folder_name : folderRecord?.folder_name,
        color_code:audit_message["color_code"]
      });
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "shareFolder", source: folderOrDocument },
            'en',
          )
        );
    }
    catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }


  // async downloadFolder(req, res, entity_type) {
  //   const user = req?.user;
  //   try {
  //     const { folderIds,isAnnotations } = req?.body;
  //     if (!folderIds || !Array.isArray(folderIds) || folderIds.length === 0) {
  //       throw new CustomError({ code: 11002, source: "Folder" });
  //     }

  //     const folders = await this.folderDbService.find({
  //       where: { id: In(folderIds), entity_type: entity_type, is_active: true, is_deleted: false },
  //       relations: ["sub_folder", "sub_folder.sub_folder"]
  //     });

  //     const validFolderPaths = [];

  //     const validFolderIds = folders.map((folder) => folder.id);
  //       // Identify invalid folder IDs
  //     const invalidFolderIds = folderIds.filter((id) => !validFolderIds.includes(id));
  
  //     if (invalidFolderIds.length > 0) {
  //       throw new Error(`Invalid Documents: ${invalidFolderIds.join(", ")}`);
  //     }

  //     let dirPath = path.join(__dirname, '../../../', `uploads/temp`);

  //     const createFolderStructure = async (parentPath: string, folder: any) => {

  //       let folderPath = path.join(parentPath, folder.folder_name);

  //       if (!fs.existsSync(folderPath)) {
  //         await fs.mkdirSync(folderPath, { recursive: true });
  //       }

  //       if (folder.sub_folder && folder.sub_folder.length > 0) {
  //         for (const sub of folder.sub_folder) {
  //           if (sub.entity_type === EntityType.FOLDER) {

  //             await createFolderStructure(folderPath, sub);
  //           } else if (sub.entity_type === EntityType.DOCUMENT) {
  //             if (isAnnotations) {
  //               if (sub.redact_document_path) {
  //                 if(sub.redact_with_annotations) {
  //                   await this.sambaService.downloadFile(sub.redact_with_annotations, folderPath)
  //                 } else {
  //                   await this.sambaService.downloadFile(sub.annotations_document_path, folderPath)
  //                 }
  //               } else if (sub.annotations_document_path) {
  //                 await this.sambaService.downloadFile(sub.annotations_document_path, folderPath)
  //               }
  //             } else {
  //               if (sub.redact_document_path) {
  //                 await this.sambaService.downloadFile(sub.redact_document_path, folderPath)
  //               } else {
  //                 await this.sambaService.downloadFile(sub.folder_path, folderPath)
  //               }
  //             }
  //           }
  //         }
  //       }
  //     };

  //     for (const fol of folders) {
  //       if (fol.entity_type === EntityType.FOLDER) {
  //         const folder = await this.folderDbService.findDescendantsTree(fol)
  //         await createFolderStructure(dirPath, folder);
  //       } else if (fol.entity_type === EntityType.DOCUMENT) {
  //         if (isAnnotations) {
  //           if (fol.redact_document_path) {
  //             await this.sambaService.downloadFile(fol.redact_with_annotations, dirPath)
  //           } else if (fol.annotations_document_path) {
  //             await this.sambaService.downloadFile(fol.annotations_document_path, dirPath)
  //           }
  //         } else {
  //           if (fol.redact_document_path) {
  //             await this.sambaService.downloadFile(fol.redact_document_path, dirPath)
  //           } else {
  //             await this.sambaService.downloadFile(fol.folder_path, dirPath)
  //           }
  //         }
  //       }
  //     }

  //     const zipName = `downloaded-folders-${Date.now()}.zip`;
  //     res.setHeader("Content-Type", "application/zip");
  //     res.setHeader("Content-Disposition", `attachment; filename=${zipName}`);

  //     const archive = archiver('zip', {
  //       zlib: { level: 9 },
  //     });


  //     archive.on('error', (err) => {
  //     });

  //   archive.pipe(res);
  //   archive.directory(dirPath, false);
  //   await archive.finalize();

  //   fs.rmSync(dirPath, { recursive: true, force: true });
  //   fs.mkdirSync(dirPath, { recursive: true })

  //     for(const folder of folders) {
  //       const action = `<b>${folder.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name} ${folder.entity_type === 'document' ? 'document' : 'folder'}</b> is downloaded`
  //       this.eventEmitter.emit('event.data.audit', {
  //         action: action,
  //         created_by: user,
  //         audit_type: folder.entity_type,
  //         folder: folder,
  //         claim_number: folder?.claim_number,
  //         folder_name: folder.entity_type === EntityType.DOCUMENT ? folder.display_folder_name : folder?.folder_name
  //       });
  //     }

  //   } catch (e) {
  //     return res.status(400).send(this.i18n.handleError(e?.message, user?.language));
  //   }
  // }

  async downloadFolder(req, res, entity_type) {
      const user = req?.user;
      try {
        const { folderIds,isAnnotations } = req?.body;
        if (!folderIds || !Array.isArray(folderIds) || folderIds.length === 0) {
          throw new CustomError({ code: 11002, source: "Folder" });
        }
  
        const folders = await this.folderDbService.find({
          where: { id: In(folderIds), is_active: true, is_deleted: false },
          relations: ["sub_folder", "sub_folder.sub_folder"]
        });
  
  
        const validFolderIds = folders.map((folder) => folder.id);
        if(folders.some((folder)=>folder.is_freezed)){
          throw new CustomError({code:110047,source:"Folder"})
        }
          // Identify invalid folder IDs
        const invalidFolderIds = folderIds.filter((id) => !validFolderIds.includes(id));
    
        if (invalidFolderIds.length > 0) {
          throw new Error(`Invalid Documents: ${invalidFolderIds.join(", ")}`);
        }
  
        const zipName = `downloaded-${Date.now()}.zip`;

        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);

        const archive = archiver('zip', { zlib: { level: 9 } });

        archive.on('error', (err) => {
          throw err;
        });

        // Pipe the archive stream directly to the response
        archive.pipe(res);
       
  
        for (const fol of folders) {
          if (fol.entity_type === EntityType.FOLDER) {
            let folder_path = path.join(__dirname, `../../../${this.basePath}/${fol?.folder_path}`);
            if (fs.existsSync(folder_path)) {
              const folderName = path.basename(folder_path);
              archive.directory(folder_path,folderName);
            }
          } else if (fol.entity_type === EntityType.DOCUMENT) {
            if (isAnnotations) {
              if (fol.annotations_document_path) {
                let document_path = path.join(__dirname, `../../../${this.basePath}/${fol?.annotations_document_path}`);
                if (fs.existsSync(document_path)) {
                  const fileName = path.basename(document_path);
                  archive.file(document_path, { name: fileName });
                }
              }else if (fol.redact_document_path) {
                let document_path = path.join(__dirname, `../../../${this.basePath}/${fol?.redact_document_path}`);
                if (fs.existsSync(document_path)) {
                  const fileName = path.basename(document_path);
                  archive.file(document_path, { name: fileName });
                }
              } else {
                let document_path = path.join(__dirname, `../../../${this.basePath}/${fol?.folder_path}`);
                if (fs.existsSync(document_path)) {
                  const fileName = path.basename(document_path);
                  archive.file(document_path, { name: fileName });
                }
              }
            } else {
              if (fol.redact_document_path) {
                let document_path = path.join(__dirname, `../../../${this.basePath}/${fol?.redact_document_path}`);
                if (fs.existsSync(document_path)) {
                  const fileName = path.basename(document_path);
                  archive.file(document_path, { name: fileName });
                }
              } else {
                let document_path = path.join(__dirname, `../../../${this.basePath}/${fol?.folder_path}`);
                if (fs.existsSync(document_path)) {
                  const fileName = path.basename(document_path);
                  archive.file(document_path, { name: fileName });
                }
              }
            }
          }
        }
  
        
      await archive.finalize();

  
        for(const folder of folders) {
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "doc_or_folder_downloaded",entity_type:folder.entity_type === 'document' ? 'document' : 'folder',folder_name:folder.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name}, "en"
          )     
          // const action = `<b>${folder.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name} ${folder.entity_type === 'document' ? 'document' : 'folder'}</b> is downloaded`
          this.eventEmitter.emit('event.data.audit', {
            action: audit_message["message"],
            created_by: user,
            audit_type: folder.entity_type,
            folder: folder,
            color_code:audit_message["color_code"],

            file_number:folder?.file_number,
            folder_name: folder.entity_type === EntityType.DOCUMENT ? folder.display_folder_name : folder?.folder_name
          });
        }
  
      } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, user?.language));
      }
    }

  async downloadFile(req, res) {
    const user = req?.user;
    try {
        const { folderIds, isAnnotations } = req?.body;

        // Validate folderIds
        if (!folderIds || folderIds.length === 0) {
            throw new CustomError({ code: 11001, source: "Folder"});
        }

        // Fetch matching folders from the database
        const allFolders = await this.folderDbService.find({
            where: { id: In(folderIds), entity_type: EntityType.DOCUMENT, is_active: true, is_deleted: false },
        });

        if (!allFolders.length) {
            throw new CustomError({ code: 11002, source: "File" });
        }

        // Identify invalid folder IDs
        const validFolderIds = allFolders.map((folder) => folder.id);
        if(allFolders.some((folder)=>folder.is_freezed)){
          throw new CustomError({code:110047,source:"Folder"})
        }
        const invalidFolderIds = folderIds.filter((id) => !validFolderIds.includes(id));

        if (invalidFolderIds.length > 0) {
            throw new Error(`Invalid Documents: ${invalidFolderIds}`);
        }

        // If multiple files, call downloadFolder
        if (folderIds.length > 1) {
            return await this.downloadFolder(req, res, EntityType.DOCUMENT);
        }

        // Single folder case
        const file = allFolders[0];

        let filePath = null;
        // let auditAction = `<b>${file.display_folder_name}</b> document downloaded`;
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "doc_or_folder_downloaded",entity_type: 'document',folder_name: file?.folder_name}, "en"
        )     
     
        if (isAnnotations) {
          if (file.redact_document_path) {
              // If isAnnotations is true and redact_document_path exists, download redact_with_annotations
              if(file.redact_with_annotations) {
                filePath = file.redact_with_annotations;
              } else {
                filePath = file.annotations_document_path;
              }
          } else {
              // If redact_document_path is null, download annotations_document_path
              filePath = file.annotations_document_path;
          }
      } else {
          if (file.redact_document_path) {
              // If isAnnotations is false and redact_document_path exists, download redact_document_path
              
              if(file.redact_document_path) {
                filePath = file.redact_document_path;
              } else {
                filePath = file.folder_path;
              }
          } else {
              // If redact_document_path is null, download folder_path
              filePath = file.folder_path;
          }
      }
        // Read file and send response
        //SAMBA
        // const { buffer } = await this.sambaService.readFile(filePath)
        const buffer = await fs.readFileSync(path.join(this.basePath,filePath))
        this.eventEmitter.emit("event.data.audit", {
            action: audit_message["message"],
            created_by: user,
            audit_type: file.entity_type,
            folder: file.id,
            color_code:audit_message["color_code"],

            file_number:file?.file_number,
            folder_name: file?.display_folder_name
        });

        res.setHeader("Content-Type", "application/pdf");
        const { dir, name, ext } = path.parse(filePath);
        let file_name = `${name}${ext}` || 'downloaded-file.pdf';
        res.setHeader("Content-Disposition", `attachment; filename="${file_name}"`);
        res.setHeader("X-Success-Message", "File downloaded successfully");

        return res.send(buffer);

    } catch (e) {
        return res.status(400).send(this.i18n.handleError(e?.message, user?.language));
    }
}


  async advanceSearch(req, res) {
    try {
      const { query, body } = req;
      const pagination = PaginationMapper(query);
      const order = OrderMapper(query);
      let filter_input = body?.filter ? { ...body.filter } : {};
      filter_input.search_by = "file_number";

      filter_input.is_deleted = false
      filter_input.sub_folder=[]
      if(filter_input?.file) {
        filter_input.is_root = true;
        filter_input.folder_name = Not('Temp');
          //File Type
        if (filter_input?.file.folder_type) {
          filter_input.folder_type = {
            id: filter_input?.file.folder_type
          }
        }


        if (filter_input?.file.file_number) {
          filter_input.file_number = filter_input?.file.file_number
        }


        if (filter_input?.file.insured_name) {
          filter_input.insured_name = ILike(`%${filter_input.file.insured_name}%`);
        }
        //File Marks
        if (filter_input?.file.file_marks) {
        // console.log("file.file_marks",filter_input.file.file_marks)
        // const fileMarkIds = filter_input.file.file_marks.map(mark => mark.id);

        // Fetch folders that have any of the specified fileMarks
        // const folderData = await this.folderDbService.find({
        //     where: { file_marks: { id: In(filter_input.file.file_marks) } },
        //     relations: ['file_marks']
        // });

        // Filter folders that contain *all* the fileMarkIds
        // const filteredFolders = folderData.filter(folder => {
        //     const folderMarkIds = folder?.file_marks?.map(mark => mark.id) || [];
        //     return filter_input.file.file_marks.every(id => folderMarkIds.includes(id)); // Ensure all required IDs exist
        // });

        // Extract folder IDs
        // const folderIds = filteredFolders.map(folder => folder.id);
        
        // Update filter_input with the filtered IDs
        // filter_input = { ...filter_input, id: In(filteredFolders.map(folder => folder.id)) };
          filter_input.file_marks= { id: In(filter_input.file.file_marks) }
        }

        if (filter_input?.file.start_date && filter_input?.file.end_date) {
          filter_input.created_at = Between(startOfDay(new Date(filter_input?.file.start_date)), endOfDay(new Date(filter_input?.file.end_date)))
        }

        if (filter_input?.file.department) {
          filter_input.department = {
            id:filter_input?.file.department
          }
        }
        delete filter_input?.file;
      }
      

      if (filter_input.file_type && filter_input.file_desc) {
        // Both filters provided
        filter_input.sub_folder = {
          entity_type: EntityType?.FOLDER,
          folder_properties: Raw(
            alias =>
            `LOWER(JSON_UNQUOTE(JSON_EXTRACT(${alias}, '$.folder_type'))) = LOWER(:folder_type) AND LOWER(TRIM(JSON_UNQUOTE(JSON_EXTRACT(${alias}, '$.folder_description')))) = LOWER(TRIM(:folder_description))`,
            {
              folder_type: filter_input.file_type,
              folder_description: filter_input.file_desc,
            }
          ),
        }
        delete filter_input.file_type;
        delete filter_input.file_desc;
      } else if (filter_input.file_type) {
        // Only folder_type filter
        filter_input.sub_folder= {
          entity_type: EntityType?.FOLDER,
          folder_properties: Raw(
            alias => 
              `LOWER(JSON_UNQUOTE(JSON_EXTRACT(${alias}, '$.folder_type'))) = LOWER(:folder_type)`,
            { folder_type: filter_input.file_type }
          ),
        }
        delete filter_input.file_type;
      } else if (filter_input.file_desc) {
        // Only folder_description filter
        filter_input.sub_folder = {
          entity_type: EntityType?.FOLDER,
          folder_properties: Raw(
            alias => `LOWER(JSON_UNQUOTE(JSON_EXTRACT(${alias}, '$.folder_description'))) = LOWER(:folder_description)`,
            { folder_description: filter_input.file_desc }
          ),
        }
        delete filter_input.file_desc;
      }
      
      //Folder Type
      // if (filter_input.file_type) {
      //   filter_input.sub_folder.push({
      //     entity_type: EntityType?.FOLDER,
      //     folder_properties: Raw(
      //       alias => `JSON_EXTRACT(${alias}, '$.folder_type') = :folder_type`,
      //       { folder_type: filter_input.file_type }
      //     ),
      //   })
      //   delete filter_input.file_type;
      // }

      // //Folder description
      // if (filter_input.file_desc) {
      //   filter_input.sub_folder.push({
      //     entity_type: EntityType?.FOLDER,
      //     folder_properties: Raw(
      //       alias => `JSON_EXTRACT(${alias}, '$.folder_description') = :folder_description`,
      //       { folder_description: filter_input.file_desc }
      //     ),
      //   })
      //   delete filter_input.file_desc;
      // }

      //document Type
      // if (filter_input.doc_desc) {
      //   filter_input.sub_folder.push({
      //     entity_type: EntityType?.DOCUMENT,
      //     folder_properties: Raw(
      //       alias => `JSON_EXTRACT(${alias}, '$.document_description') = :document_description`,
      //       { document_description: filter_input.doc_desc }
      //     ),
      //   })
      //   delete filter_input.doc_desc;
      // }

      // //document description
      // if (filter_input.doc_type) {
      //   filter_input.sub_folder.push({
      //     entity_type: EntityType?.DOCUMENT,
      //     folder_properties: Raw(
      //       alias => `JSON_EXTRACT(${alias}, '$.document_type') = :document_type`,
      //       { document_type: filter_input.doc_type }
      //     ),
      //   })
      //   delete filter_input.doc_type;
      // }

      if (filter_input.doc_type && filter_input.doc_desc) {
        filter_input.sub_folder = {
          entity_type: EntityType?.DOCUMENT,
          folder_properties: Raw(
            alias =>
              `LOWER(JSON_UNQUOTE(JSON_EXTRACT(${alias}, '$.document_type'))) = LOWER(:document_type) AND LOWER(JSON_UNQUOTE(JSON_EXTRACT(${alias}, '$.document_description'))) = LOWER(:document_description)`,
            {
              document_type: filter_input.doc_type,
              document_description: filter_input.doc_desc,
            }
          ),
        };
        delete filter_input.doc_type;
        delete filter_input.doc_desc;
      } else if (filter_input.doc_type) {
        filter_input.sub_folder = {
          entity_type: EntityType?.DOCUMENT,
          folder_properties: Raw(
            alias =>
              `LOWER(JSON_UNQUOTE(JSON_EXTRACT(${alias}, '$.document_type'))) = LOWER(:document_type)`,
            { document_type: filter_input.doc_type }
          ),
        };
        delete filter_input.doc_type;
      } else if (filter_input.doc_desc) {
        filter_input.sub_folder = {
          entity_type: EntityType?.DOCUMENT,
          folder_properties: Raw(
            alias =>
              `LOWER(JSON_UNQUOTE(JSON_EXTRACT(${alias}, '$.document_description'))) = LOWER(:document_description)`,
            { document_description: filter_input.doc_desc }
          ),
        };
        delete filter_input.doc_desc;
      }

      if (filter_input.captured_date) {
        filter_input.sub_folder["entity_type"]=EntityType?.DOCUMENT;
        filter_input.sub_folder["created_at"] = Between(startOfDay(new Date(filter_input.captured_date)), endOfDay(new Date(filter_input.captured_date)));
        delete filter_input.captured_date;
      }

      if (filter_input.updated_at) {
        filter_input.sub_folder["entity_type"]=EntityType?.DOCUMENT;
        filter_input.sub_folder["updated_at"] = Between(startOfDay(new Date(filter_input.updated_at)), endOfDay(new Date(filter_input.updated_at)));
        delete filter_input.updated_at;
      }

      const filters = FilterMapper(filter_input, query);
      const { skip, take } = pagination;
      const searchFilter: any = {
        where: filters,
        skip,
        take,
        order,
        relations: ["created_by", "folder_type", "department"],
      };
      let send_data;
      if(filter_input?.file) {
        let [data,total]  = await this.folderDbService.findAndCountTree(searchFilter,true);
        send_data = { data: data, total, pagination };
      } else {
        let [data,total] = await this.folderDbService.findAndCountTree(searchFilter);
        send_data = { data: data, total, pagination };
      }
      

     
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

  async addFileMarkerToFolder(req, res) {
    const user = req?.user;
    try {
      const { folderMarkIds } = req.body;  // Extract file marker ID from request body

      const folder = await this.folderDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false, parent_id: null },
        relations: ["file_marks"],
      });

      if (!folder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }

      if(folder && folder.is_freezed){
        throw new CustomError({code:110047,source:"Folder"})
      }

      let fileMarkers = [];

       // Fetch the file marker
      if (folderMarkIds?.length > 0) {
        fileMarkers = await this.fileMarkerDbService.find({
          where: { id: In(folderMarkIds), is_active: true, is_deleted: false },
        });
  
        if (!fileMarkers || fileMarkers.length === 0) {
          throw new CustomError({ code: 11002, source: "File Marker" });
        }
      }
  
      // Add unique markers to the folder or empty if removing all
      let folderBind = new Folder().bind({
        id: req?.params.id,
        file_marks: (folderMarkIds || []).map((d) =>{
          return new FileMarks().bind({ id: d })
        }),
      });
      const savedFileMarker = await this.folderDbService.save(folderBind);
      const savedFolder = await this.folderDbService.findOne({
        where: { id: savedFileMarker.id, is_active: true, is_deleted: false },
        relations: ["file_marks"],
      });
      const file_markers = savedFolder.file_marks
      for(const fileMarker of fileMarkers) {
        let audit_message = await this.i18n.handleAudit(
          {
            actions: "file_marker_added",
            entity_type: savedFileMarker?.entity_type === 'document' ? 'document' : 'folder',
            folder_name: savedFileMarker?.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name}, "en"
        )     
        // const action = `<b>${fileMarker?.marker_label} file marker</b> is added to <b>${savedFileMarker?.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name} ${savedFileMarker?.entity_type === 'document' ? 'document' : 'folder'}</b>`
        this.eventEmitter.emit('event.data.audit', {
          action: audit_message["message"],
          created_by: user,
          audit_type: AuditType.FILE_MARKER,
          folder: savedFileMarker.id,
          file_number:savedFileMarker?.file_number,
          color_code:audit_message["color_code"],
          folder_name: savedFileMarker?.entity_type === EntityType.DOCUMENT ? folder?.display_folder_name : folder?.folder_name,

        });
      }

      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "update", source: "File Marker" },
            "en",
            {
              file_markers
            }
          )
        );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getMarkedPages(req, res): Promise<any> {
    try {
      const existingClaimFolder = await this.folderDbService.findOne({
        where: { id: req?.params?.id },
      });

      if (!existingClaimFolder) {
        throw new CustomError({ code: 11002, source: "Root Folder" });
      }

      const findMarkedPage = await this.markedPageDbService.find({
        where: {
          folder: {
            file_number:existingClaimFolder?.file_number
          },
          is_marked:true,
          is_active: true,
          is_deleted: false,
        },
        relations:['page_mark','created_by','folder.parent']
      });
      let transformedData;
      if(findMarkedPage.length) {
        transformedData = plainToInstance(MarkedPageListResponseDto, findMarkedPage, {
          excludeExtraneousValues: true,
        });
      }
      
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder Marked Page" },
            "en",
            transformedData ? transformedData : []
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async chronologicalOrder(req, res): Promise<any> {
    try {
      const rootFolder = await this.folderDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_root: true },
        relations: [
          "sub_folder",
          "sub_folder.sub_folder",
          "created_by",
          "entity_setting",
          "entity_setting.folder_properties",
          "default_entity_setting",
          "default_entity_setting.folder_properties"
        ],
      });

      // const tempFolder = await this.folderDbService.findOne({where: { folder_name: 'Temp' }})

      if (!rootFolder) {
        throw new CustomError({ code: 11002, source: "Root Folder" });
      }

      
      // if (rootFolder.file_number) {
        const files = await this.folderDbService.find({where: {file_number: rootFolder.file_number, entity_type: EntityType.DOCUMENT, is_active: true}, order: { created_at: 'DESC' }})
      // } 
      // else {
      //   files = await this.folderDbService.find({where: {file_number: null, entity_type: EntityType.DOCUMENT}, order: { created_at: 'DESC' }})
      // }

      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Folder" },
          "en",
          files
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }


  async listFileMarksForFolder(req,res){
    try{
      const folder = await this.folderDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false, parent_id: null },
        relations: ["file_marks"],
      });

      if (!folder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }

      const FileMarks=folder.file_marks;
      return res
      .status(200)
      .send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "File marks" },
          "en",
          FileMarks
        )
      );
    }
    catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getBasicInfoDetails(req,res){
    try{
     const folder=await this.folderDbService.findOne(
      { where: { id: req?.params.id, is_active: true, is_deleted: false}, relations: ["folder_type","department"]},
   )
   const basicInfoDetails = await this.fileOptionsTableDbService.find({ where: {is_selected: true }});

    let fileOptions = {};
        basicInfoDetails.forEach(option => {
            let value = folder.hasOwnProperty(option.key) ? folder[option.key] : null;

            // Extract 'name' only if key is 'folder_type' and the value is an object
            if (option.key === "folder_type" && value && typeof value === "object" && value.hasOwnProperty("name")) {
                value = value.name;
            }
            if (option.key === "department" && value && typeof value === "object" && value.hasOwnProperty("department_name")) {
              value = value.department_name;
            }

            fileOptions[option.name] = value;
        });
        
        return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Basic Info" },
            "en",
            fileOptions
          )
        );
    
    }
    catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }

  }

  async moveFileToFolder(req, res): Promise<any> {
    try {
      const body = req?.body;
      const created_by = req?.user?.id;
      const file = await this.folderDbService.findOne({where: {id: body?.id}, relations:['parent']});

      if(file && file.is_freezed){
        throw new CustomError({code:110047,source:"Folder"})
      }
      if (!file) {
        throw new CustomError({ code: 11002, source: "File" });
      }
      if (file.parent) {
        const parentFolder = new Folder().bind({
          id: file?.parent?.id,
          sub_folder_count: file?.parent?.sub_folder_count - 1,
        })
        await this.folderDbService.save(parentFolder);
      }

      let findDivision;
      if(body?.division) {
        findDivision = await this.divisionDbService.findOne({where:{division_code:body?.division}})
      }
      // const findEntity = await this.entitySettingsTableDbService.findOne({
      //   where: {
      //     name: body?.file_type,
      //     entity_type: EntityType?.DOCUMENT,
      //     is_active: true,
      //   },
      //   relations: ["structure.department"],
      // });
      let findEntity;
      if(body?.division) {
        findEntity = await this.entitySettingsTableDbService.findOne({
          where: {
            id: body?.file_type,
            entity_type: EntityType?.DOCUMENT,
            is_active: true,
            structure:{
              folder_type:{
                name:body?.folder_type
              }
            },
            division:{
              division_code:body?.division
            },
          },
          relations: ["structure.department"],
        });
      } else {
        findEntity = await this.entitySettingsTableDbService.findOne({
          where: {
            id: body?.file_type,
            entity_type: EntityType?.DOCUMENT,
            is_active: true,
            structure:{
              folder_type:{
                name:body?.folder_type
              }
            },
          },
          relations: ["structure.department"],
        });
      }
      
      // const root_path = `${body?.file_number}-${body?.file_name}`;
      const root_path = body?.file_number && body?.file_name ? `${body?.file_number}-${body?.file_name}` : `${body?.file_number}`;

      const value = body?.value
      if (!findEntity) {
        throw new CustomError({ code: 11002, source: "Entity" });
      }
        const existingClaimFolder = await this.folderDbService.findOne({
          where: { folder_name: root_path },
        });
        let rootFolder;
        let entityStructure = await this.folderStructureDbService.findAncestors(
          {
            where: { is_active: true, id: findEntity?.structure?.id , folder_type: { name: body?.folder_type }},
            relations: ["created_by", "parent"],
          }
        );
        let defaultDocument = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.DOCUMENT,is_active:true,is_deleted:false}})
        let defaultFolder = await this.defaultEntitySettingsDbService.findOne({where:{entity_type:EntityType?.FOLDER,is_active:true,is_deleted:false}})
        if (!existingClaimFolder) {


          let folderStructure = await this.folderStructureDbService.findOne({
            where: {
              is_active: true,
              department: { id: findEntity?.structure?.department?.id },
              folder_type: { name: body?.folder_type },
              is_root: true,
            },
            relations: ["created_by", "department", "parent"],
            depth: 1,
          });
          const folderPath = path.join(this.basePath, root_path);
          if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true });
          }
          // const isExist = await this.sambaService.folderExists(root_path);
          // if (!isExist) {
          //   await this.sambaService.createDirectory(root_path);
          // }
          let folder_type = await this.folderTypeDbService.findOne({ where: { name: 'Claim' } })
          rootFolder = await this.folderDbService.save(
            new Folder().bind({
              folder_name: root_path,
              file_number: body?.file_number,
              file_name: body?.file_name,
              insured_name: body?.file_name,
              folder_path: root_path,
              is_root: true,
              sub_folder_count: 0,
              entity_type: EntityType?.FOLDER,
              created_by: created_by,
              department: new Department().bind({ id: findEntity?.structure?.department?.id }),
              folder_type: folder_type?.id
            })
          );
          let audit_message = await this.i18n.handleAudit(
            {
              actions: "claim_folder_created",folder_name:rootFolder?.folder_name,file_number:rootFolder?.file_number}, "en"
          )     

          // const action = `<b>Claim folder ${rootFolder?.folder_name}</b> created for <b>Claim ${rootFolder?.file_number}</b>`
          this.eventEmitter.emit('event.data.audit', {
            action: audit_message["message"],
            created_by: created_by,
            audit_type: AuditType.FOLDER,
            folder: rootFolder?.id,
            file_number:rootFolder?.file_number,
            folder_name: rootFolder?.folder_name,
            color_code:audit_message["color_code"]
          });

          //first Level Folder
          const createRecursive = async (
            folderData: any,
            current_path: string,
            parent: Folder | null = null
          ) => {
            // folderData.folder_name = folderData.folder_name.replace(/\s+/g, '-')
            const entity = await this.entitySettingsTableDbService.findOne({
              where: {
                structure: {
                  id: folderData?.id,
                },
                entity_type: EntityType?.FOLDER,
                is_active: true,
              },
              relations: ["structure.department"],
            });
            let newFolderPath;
            let subClaimNumber;
            let folder_name;
            let service_provider;
            let sub_claimant_name;
            if (!folderData?.is_multiple && body?.value) {
              if (folderData?.is_root) {
                newFolderPath = path.join(
                  current_path,
                  `${folderData.folder_name}-${root_path}`
                );
                folder_name = `${folderData.folder_name}-${root_path}`
              } else {
                newFolderPath = path.join(
                  current_path,
                  folderData.folder_name
                );
                folder_name = folderData.folder_name
              }

            } else {
              if(body?.value[folderData?.field_name]) {
                newFolderPath = path.join(
                  current_path,
                  `${folderData.folder_name}-${body?.value[folderData?.field_name]}`
                );
                if(folderData?.field_name == ENTITY_FIELD_LIST?.CLAIMANT) {
                  sub_claimant_name =body?.value[folderData?.field_name]
                } else if(folderData?.field_name == ENTITY_FIELD_LIST?.SERVICE_PROVIDER) {
                  service_provider=body?.value[folderData?.field_name]
                }
                subClaimNumber = body?.sub_claim_number;
                folder_name = `${folderData.folder_name}-${body?.value[folderData?.field_name]}`
              }
            }

            if (newFolderPath && folder_name) {
              // Folder creation in server

              //FS
              const folderPath = path.join(this.basePath, newFolderPath);
              if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath, { recursive: true });
              }

              //SAMBA
              // const isExist = await this.sambaService.folderExists(newFolderPath);
              // if (!isExist) {
              //   // fs.mkdirSync(root_path, { recursive: true });
              //   await this.sambaService.createDirectory(newFolderPath);
              // }
              const folder = new Folder().bind({
                folder_name: folder_name,
                entity_type: EntityType?.FOLDER,
                folder_path: newFolderPath,
                sub_claim_number: subClaimNumber ? subClaimNumber : null,
                entity_setting: entity
                  ? new EntitySettingsTable().bind({ id: entity?.id })
                  : null,
                default_entity_setting: new DefaultEntitySettingsTable().bind({ id: defaultFolder?.id }),
                file_number: body?.file_number,
                file_name: body?.file_name,
                folder_properties: {
                  folder_type: entity?.name,
                  folder_description: entity?.description
                },
                sub_claimant_name: sub_claimant_name ? sub_claimant_name : null,
                service_provider: service_provider ? service_provider : null,
                parent: parent, // Parent entity
                is_root: parent === null, // Root folder if no parent
                created_by: created_by,
                structure: new FolderStructure().bind({id:folderData?.id}),
              });

              if(parent) {
                const findParent = await this.folderDbService.findOne({
                  where: { id: parent?.id },
                });
                const updateParentCount = new Folder().bind({
                  id: findParent?.id,
                  sub_folder_count: findParent?.sub_folder_count + 1,
                  updated_by: created_by,
                });
                await this.folderDbService.save(updateParentCount);
              }
              
              const savedFolder = await this.folderDbService.save(folder);
              let audit_message = await this.i18n.handleAudit(
                {
                  actions: "claim_folder_created",folder_name:rootFolder?.folder_name,file_number:rootFolder?.file_number}, "en"
              )     
              // const action = `<b>Claim folder ${savedFolder.folder_name}</b> created for <b>Claim ${savedFolder.file_number}</b>`
              this.eventEmitter.emit('event.data.audit', {
                action: audit_message["message"],
                created_by: created_by,
                audit_type: AuditType.FOLDER,
                folder: savedFolder?.id,
                file_number: savedFolder?.file_number,
                folder_name: savedFolder?.folder_name,
                color_code:audit_message["color_code"]
              });

              if (folderData.sub_folder && folderData.sub_folder.length > 0) {
                for (const child of folderData.sub_folder) {
                  await createRecursive(child, newFolderPath, savedFolder);
                }
              }
              return savedFolder;
            }
            // }
          };
          await createRecursive(folderStructure, root_path, rootFolder);
        }
          let extractedPath = await this.folderUnshiftPath(entityStructure);
          let temp = root_path;
          let createDocument
          let parentFolder = [];
          let claim_folder = [];
          for (let i = 0; i < extractedPath.length; i++) {
            let obj = extractedPath[i];
            let folder_name;
            if(!obj?.is_root) {
              let checkParentCreated = extractedPath.find(i=>i.id == obj.parent.id);
              if(checkParentCreated?.is_not_created) {
                obj["is_not_created"] = true;
                continue;
              }
            }
            if (obj?.is_multiple) {
              if(value[obj?.field_name]) {
                temp = path.join(temp, `${obj?.folder_name}-${value[obj?.field_name]}`);
                folder_name = `${obj?.folder_name}-${value[obj?.field_name]}`;
              }
            } else {
              if (obj?.is_root) {
                folder_name = `${obj?.folder_name}-${root_path}`;
                temp = path.join(temp, folder_name)
              } else {
                temp = path.join(temp, obj?.folder_name)
                folder_name = obj?.folder_name;
              }
            }
            if(temp && folder_name) {
              const claimFolder = await this.folderDbService.findOne({
                where: { folder_path: temp },
              });
              claim_folder.push(claimFolder)
              obj["is_not_created"] = false;
              let addBasePath = temp;
              let savedFolder;

              if (!claimFolder) {
  
                let removeLastPath = temp.replace(/\/[^\/]+$/, '')
                const findParentFolder = await this.folderDbService.findOne({
                  where: { folder_path: removeLastPath },
                  relations: ["parent"],
                });
                parentFolder.push(findParentFolder);
                const entity = await this.entitySettingsTableDbService.findOne({
                  where: {
                    structure: {
                      id: obj?.id,
                    },
                    entity_type: EntityType?.FOLDER,
                    is_active: true,
                  },
                  relations: ["structure.department"],
                });

                // const isExist = await this.sambaService.folderExists(addBasePath);
                // if (!isExist) {
                //   await this.sambaService.createDirectory(addBasePath);
                // }
                const folderPath = path.join(this.basePath, addBasePath);
                if (!fs.existsSync(folderPath)) {
                  fs.mkdirSync(folderPath, { recursive: true });
                }
                const folder = new Folder().bind({
                  folder_name: folder_name,
                  entity_type: EntityType?.FOLDER,
                  folder_path: temp,
                  entity_setting: entity
                    ? new EntitySettingsTable().bind({ id: entity?.id })
                    : null,
                    default_entity_setting: new DefaultEntitySettingsTable().bind({id:defaultFolder?.id}),
                  folder_properties: {
                    folder_type: entity?.name,
                    folder_description: entity?.description
                  },
                  file_number: body?.file_number,
                  file_name: body?.file_name,
                  sub_claim_number: findParentFolder?.sub_claim_number,
                  parent: new Folder().bind({ id: findParentFolder?.id }),
                  created_by: created_by,
                  structure: new FolderStructure().bind({id:obj?.id}),
                });
                const updateParentCount = new Folder().bind({
                  id: findParentFolder?.id,
                  sub_folder_count: findParentFolder?.sub_folder_count + 1,
                  updated_by: created_by,
                });
                await this.folderDbService.save(updateParentCount);
                savedFolder = await this.folderDbService.save(folder);
                let audit_message = await this.i18n.handleAudit(
                  {
                    actions: "doc_or_folder_moved",
                    folder_name:savedFolder?.folder_name,entity_type:savedFolder.entity_type === 'document' ? 'document' : 'folder',
                    dest_folder:findParentFolder?.folder_name}, "en"
                )     
                
                // const action = `${savedFolder?.folder_name} file is moved to this ${findParentFolder?.folder_name}`
                this.eventEmitter.emit('event.data.audit', {
                  action: audit_message["message"],
                  created_by: created_by,
                  audit_type: savedFolder.entity_type,
                  folder: savedFolder.id,
                  file_number:savedFolder?.file_number,
                  folder_name: savedFolder?.folder_name,
                  color_code:audit_message["color_code"]
                });
              }
              if (obj?.folder_name == findEntity?.structure?.folder_name) {
                // await this.sambaService.renameFile(file.folder_path,path.join(`${addBasePath}`,`${file.folder_name}`));
                fs.renameSync(path.join(this.basePath, file.folder_path), path.join(this.basePath, `${addBasePath}`,`${file.folder_name}`));
                if (file.annotations_document_path) {
                  // await this.sambaService.renameFile(file.annotations_document_path, path.join(`${addBasePath}`,`annotation_document_${file.folder_name}`))
                  fs.renameSync(path.join(this.basePath,file.annotations_document_path), path.join(this.basePath, `${addBasePath}`, path.basename(file.annotations_document_path)));
                }
                if (file.redact_document_path) {
                  // await this.sambaService.renameFile(file.redact_document_path, path.join(`${addBasePath}`, `redact_document_${file.folder_name}`))
                  fs.renameSync(path.join(this.basePath,file.redact_document_path), path.join(this.basePath, `${addBasePath}`, path.basename(file.redact_document_path)));
                }
                let findDocumentByTempId;
                if(body?.dup_files && body?.dup_files.length) {
                  findDocumentByTempId = await this.folderDbService.find({where:{temp_id:In(body?.dup_files)}});
                }
                const createDocumentBind = new Folder().bind({
                  id: file?.id,
                  entity_type: EntityType?.DOCUMENT,
                  folder_path: `${temp}/${file?.folder_name}`,
                  entity_setting: findEntity
                    ? new EntitySettingsTable().bind({ id: findEntity?.id })
                    : null,
                    default_entity_setting: new DefaultEntitySettingsTable().bind({id:defaultDocument?.id}),
                  folder_properties: {
                    document_type: findEntity?.name,
                    document_description: findEntity?.description
                  },
                  file_number: body?.file_number,
                  file_name: body?.file_name,
                  sub_claim_number: body?.sub_claim_number,
                  parent: new Folder().bind({ id: savedFolder ? savedFolder?.id : claimFolder?.id }),
                  created_by: created_by,
                  temp_id: file?.temp_id,
                  structure: new FolderStructure().bind({id:findEntity?.structure?.id}),
                  is_duplicate: findDocumentByTempId && findDocumentByTempId.length ? true : false,
                  annotations_document_path: file.annotations_document_path ? path.join(`${addBasePath}`, path.basename(file.annotations_document_path)) : null,
                  redact_document_path: file.redact_document_path ? path.join(`${addBasePath}`, path.basename(file.redact_document_path)) : null,
                  duplicate_files :findDocumentByTempId && findDocumentByTempId.length ? findDocumentByTempId.map((d) => {
                    return new Folder().bind({ id: d?.id });
                  }) : null,
                });
                createDocument = await this.folderDbService.save(createDocumentBind);
                const task = await this.taskTableDbService.find({where: { folder: { id: file.id }, is_active: true }});
                if (task && task.length > 0) {
                  const taskBinds = []
                  for (const t of task) {
                    const taskBind = new TaskTable().bind({
                      id: t.id,
                      file_number: body?.file_number,
                      root_id: rootFolder?.id,
                    });
                    taskBinds.push(taskBind);
                  }
                  await this.taskTableDbService.saveMultiple(taskBinds);
                }
                const { dir, name, ext } = path.parse(`${temp}/${file?.folder_name}`);
                const marked_page = await this.markedPageDbService.find({where:{folder: {id: file?.id}}});
                if (marked_page.length > 0) {
                  await this.markedPageService.updateMarkedPage(createDocument?.id,marked_page, existingClaimFolder ? existingClaimFolder?.id : rootFolder?.id);
                } else if(marked_page <= 0 && ext === '.pdf') {
                  // const filePath = await this.sambaService.readFile(path.join(this.basePath,createDocument?.folder_path));
                  let filePath: any = {};
                  filePath.buffer = fs.readFileSync(path.join(this.basePath, createDocument?.folder_path));
                  filePath.originalname = file?.display_folder_name;
                  await this.markedPageService.uploadFileToSplit(filePath,createDocument?.id,existingClaimFolder ? existingClaimFolder?.id : rootFolder?.id);
                }
                let audit_message = await this.i18n.handleAudit(
                  {
                    actions: "doc_or_folder_moved",
                    folder_name:file?.display_folder_name,entity_type:'document',
                    dest_folder:savedFolder ? savedFolder?.folder_name : claimFolder?.folder_name}, "en"
                )     
                
                // const action = `<b>${file?.display_folder_name}</b> document is moved to <b>${savedFolder ? savedFolder?.folder_name : claimFolder?.folder_name}</b>`
                this.eventEmitter.emit('event.data.audit', {
                  action: audit_message["message"],
                  created_by: created_by,
                  audit_type: createDocument.entity_type,
                  folder: createDocument.id,
                  file_number:createDocument?.file_number,
                  folder_name: file?.display_folder_name,
                  color_code:audit_message["color_code"]
                });
                // const findFile = await this.fileProcessingInfoDbService.findOne({where:{temp_id:file?.temp_id}});

                // const existingException = await this.exceptionDbService.findOne({
                //   where: { task_id: findFile.file_processing_code, issue_type: IssueType.MISSING_FILE_NUMBER, resolved_at: null }
                // }) 
                // if (existingException) {
                //   const exceptionBind = new ExceptionTable().bind({
                //     id: existingException.id,
                //     resolved_at: new Date()
                //   });
                //   await this.exceptionDbService.save(exceptionBind);
                // }
              }
              if (savedFolder) {
                const updateParentCount = new Folder().bind({
                  id: savedFolder?.id,
                  sub_folder_count: obj?.folder_name == findEntity?.structure?.folder_name ? (savedFolder?.sub_folder_count + 1) : (savedFolder?.sub_folder_count),
                  updated_by: created_by,
                });
                await this.folderDbService.save(updateParentCount);
              } else if (existingClaimFolder || createDocument) {
                const folder = await this.folderDbService.findOne({
                  where: { id: createDocument?.id },
                  relations: ["parent"],
                });
                const updateParentCount = new Folder().bind({
                  id: folder?.parent.id,
                  sub_folder_count: folder?.parent?.sub_folder_count + 1,
                  updated_by: created_by,
                });
                await this.folderDbService.save(updateParentCount);
              }
            }
          }
          const folder = await this.folderDbService.findOne({where:{id:!existingClaimFolder ? rootFolder?.id : (parentFolder[0] ? parentFolder[0]?.id : claim_folder[claim_folder.length - 1]?.id)},relations:['sub_folder'],depth: 2});
      return res
        .status(200)
        .send(
          this.i18n.handleSuccess(
            { actions: "imported", source: "Folder" },
            "en",

            folder
          )
        );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

  async deleteManualDocument(req, res): Promise<any> {
    try{
      let id = req?.params?.id;
      const findDocument = await this.folderDbService.findOne({
        where: { id: req?.params.id, is_active: true,is_manual:true,entity_type:EntityType?.DOCUMENT}
      });
      if(!findDocument) {
        throw new CustomError({ code: 11002, source: "Document" });
      }
    }catch(e){
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async documentpath (req,res):Promise<any>{
        try{
          let id=req.params.id
          const folder=await this.folderDbService.findOne({
            where :{temp_id:id,is_active:true,entity_type:EntityType?.DOCUMENT}
          })

         const transformedData = plainToInstance(FolderPathResponseDto, folder, {
            excludeExtraneousValues: true})

          return res
          .status(200)
          .send(
          this.i18n.handleSuccess(
            { actions: "retrived", source: "Folder path" },
            "en",
            transformedData
          )
        );
        }
        catch(e){
          return res.status(400).send(this.i18n.handleError(e?.message, "en"))
        }
  }

  async deleteManualFolder(req, res): Promise<any> {
    try {
      const folder = await this.folderDbService.findOne({
        where: { id: req?.params.id, is_active: true, is_deleted: false },
        relations: ["parent", "sub_folder", "structure", "default_entity_setting", "file_marks"],
      });
      if (!folder) {
        throw new CustomError({ code: 11002, source: "Folder" });
      }

      const deleteRecursive = async (currentFolder: any, is_root: boolean, parent: any) => {
        const deletedFolder = new DeletedFolder().bind({
          parent_folder: is_root ? new Folder().bind({ id: currentFolder.parent?.id }) : null,
          folder_name: currentFolder.folder_name,
          folder_path: currentFolder.folder_path,
          insured_name: currentFolder.insured_name,
          entity_type: currentFolder.entity_type,
          created_by: req?.user?.id,
          structure: currentFolder.structure
            ? new FolderStructure().bind({ id: currentFolder.structure.id })
            : null,
          default_entity_setting: currentFolder.default_entity_setting
            ? new DefaultEntitySettingsTable().bind({ id: currentFolder.default_entity_setting.id })
            : null,
          display_folder_name: currentFolder.display_folder_name,
          folder_properties: {
            folder_type: currentFolder.folder_properties?.folder_type,
            folder_description: currentFolder.folder_properties?.folder_description,
          },
          sub_claim_number: currentFolder.sub_claim_number,
          service_provider: currentFolder.service_provider,
          sub_claimant_name: currentFolder.sub_claimant_name,
          annotations_document_path: currentFolder.annotations_document_path,
          redact_document_path: currentFolder.redact_document_path,
          is_freezed: currentFolder.is_freezed,
          updated_by: req?.user?.id,
          parent: parent ? new DeletedFolder().bind({ id: parent.id }) : null,
          is_root: is_root,
          is_manual: currentFolder.is_manual,
          marked_page: currentFolder.marked_page,
          task_details: currentFolder.task_details,
          reason: currentFolder.reason,
          temp_id: currentFolder.temp_id,
          is_duplicate: currentFolder.is_duplicate,
          sub_folder_count: currentFolder.sub_folder_count,
          file_number: currentFolder.file_number,
          file_name: currentFolder.file_name,
          is_annotations: currentFolder.is_annotations,
          redact_with_annotations: currentFolder.redact_with_annotations,
          is_redact: currentFolder.is_redact,
          department: currentFolder.department
            ? new Department().bind({ id: currentFolder.department.id })
            : null,
          entity_setting: currentFolder.entity_setting
            ? new EntitySettingsTable().bind({ id: currentFolder.entity_setting.id })
            : null,
          pages_count: currentFolder.pages_count,
          folder_type: currentFolder.folder_type
            ? new FolderType().bind({ id: currentFolder.folder_type.id })
            : null,
          division: currentFolder.division
            ? new Division().bind({ id: currentFolder.division.id })
            : null,
        });
    
        const deleted_folder = await this.deletedFolderDbService.save(deletedFolder);

        if (currentFolder.sub_folder && currentFolder.sub_folder.length > 0) {
          for (const child of currentFolder.sub_folder) {
            const childFolder = await this.folderDbService.findOne({
              where: { id: child.id },
              relations: ["sub_folder", "structure", "default_entity_setting", "file_marks", "parent"],
            });
    
            if (childFolder) {
              await deleteRecursive(childFolder, false, deleted_folder);
            }
          }
        }

        await this.folderDbService.delete({ id: currentFolder.id });
      };

      await deleteRecursive(folder, true, null);

      if (folder.parent) {
        const parentFolder = await this.folderDbService.findOne({
          where: { id: folder.parent.id },
          relations: ["sub_folder"],
        });
    
        if (parentFolder) {
          const updatedParent = new Folder().bind({
            id: parentFolder.id,
            sub_folder_count: Math.max(0, (parentFolder.sub_folder?.length || 1) - 1),
          });
          await this.folderDbService.save(updatedParent);

          let findFolderAncestors = await this.folderDbService.findAncestors(
            {
              where: { is_active: true, id: parentFolder.id },
              relations: ["created_by", "parent"],
            }
          );
          let folders=[]
          folders.push({
            id:parentFolder.id,
            pages_count:findFolderAncestors.pages_count - folder.pages_count || 0
          },{
            id:findFolderAncestors?.id,
            pages_count:findFolderAncestors.pages_count - folder.pages_count || 0
          });
          let current = findFolderAncestors.parent;

          while (current) {
            current.pages_count = (current.pages_count || 0) - folder.pages_count;
            folders.push({
                id:current.id,
                pages_count:current.pages_count
            })
            current = current.parent;
          }
          await this.folderDbService.saveMultiple(folders);
        }
      }
    
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "deleted", source: "Folder" },
          "en",
          {
            id: req?.params.id,
            folder_name: folder?.folder_name,
          }
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async lockClaimFolder(req, res) {
    try {
      const {body}=req
      const isLocked = req?.body?.is_freezed;
  
      const claimFolder = await this.folderDbService.findOne({
        where: {
          id: req?.params.id,
          is_active: true,
          is_deleted: false,
          is_root: true
        },
        relations: ["sub_folder"]
      });
  
      if (!claimFolder) {
        throw new CustomError({ code: 11002, source: "Claim Folder" });
      }
  
     await this.folderDbService.update(
        { file_number: claimFolder.file_number },
        {
          is_freezed: body?.is_freezed,
          updated_by: req?.user?.id,
        }
      );
      let audit_message = await this.i18n.handleAudit(
        {
          actions: "claim_folder_frozen_or_unfrozen",
          folder_name:claimFolder.folder_name, is_freezed:body.is_freezed ? 'frozen' : 'unfrozen'}, "en"
      )     
      
      // const action = `<b>Claim folder ${claimFolder.folder_name}</b> is ${body.is_freezed ? 'frozen' : 'unfrozen'}</b>`
      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by: req?.user?.id,
        audit_type: AuditType.FOLDER,
        folder: claimFolder?.id,
        file_number: claimFolder?.file_number,
        folder_name: claimFolder?.folder_name,
        color_code:audit_message["color_code"]
      });

      return res.status(200).send(
        this.i18n.handleSuccess(
          {
            actions: isLocked ? "frozen" : "unfrozen",
            source: "Claim Folder"
          },
          "en",
         {id:claimFolder.id}
        )
      );
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  // async duplicateFolder(req, res, body) {
  //   try {
  //     const created_by = req.user.id
  //     const rootFolder = await this.folderDbService.findOne({
  //       where: {
  //         id: body.duplicate_file_id,
  //         is_duplicate_file: false,
  //         is_active: true,
  //         is_root: true,
  //       }
  //     })

  //     if (!rootFolder) {
  //       throw new CustomError({ code: 11002, source: "Duplicate file" });
  //     }

  //     const duplicateFile = new Folder().bind({
  //       id: rootFolder.id,
  //       is_duplicate_file: true,
  //     });
  //     const saveDuplicateFile = await this.folderDbService.save(duplicateFile)
  //     const sourceFile = await this.folderDbService.findOne({
  //       where: {
  //         id: body.source_file_id,
  //         is_root: true,
  //       }
  //     })
  //     if (!sourceFile) {
  //       throw new CustomError({ code: 11002, source: "Original file" });
  //     }
  //     const originalFile = new Folder().bind({
  //       id: sourceFile.id,
  //       duplicate_folder: [new Folder().bind({id: rootFolder.id})]
  //     })
  //     await this.folderDbService.save(originalFile)

  //     let audit_message = await this.i18n.handleAudit(
  //       {
  //         actions: "duplicate_folder",original_file:sourceFile.folder_name,duplicate_file:rootFolder.folder_name
  //       }, "en"
  //     )    
  //     this.eventEmitter.emit('event.data.audit', {
  //       action: audit_message["message"],
  //       created_by: created_by,
  //       audit_type: AuditType.DOCUMENT,
  //       folder: rootFolder.id,
  //       folder_name: rootFolder.folder_name,
  //       color_code:audit_message["color_code"]
  //     });

  //     return res.status(200).send(
  //       this.i18n.handleSuccess(
  //         {
  //           actions: "duplicate", source: rootFolder.file_number
  //         },
  //         "en",
  //         { id: saveDuplicateFile.id }
  //       )
  //     )
  //   } catch (e) {
  //     return res.status(400).send(this.i18n.handleError(e?.message, "en"));
  //   }
  // }

  async duplicateFolder(req, res, body) {
    try {


      const created_by = req?.user?.id;

      // Step 1: Validate source file
      const sourceFile = await this.folderDbService.findOne({
        where: { id: body?.source_file_id, is_root: true, is_active: true },
        relations: ['duplicate_folder'],
      });

      if (!sourceFile) {
        throw new CustomError({ code: 11002, source: "Original file" });
      }


      const duplicateIds = body?.duplicate_file_id || [];

      // Step 2: Fetch all duplicates in one go
      const duplicateFolders = await this.folderDbService.find({
        where: {
          id: In(duplicateIds),
          is_active: true
        }
      });

      const foundIds = duplicateFolders.map(f => f.id);
      const invalidIds = duplicateIds.filter(id => !foundIds.includes(id));
      if (invalidIds.length) {
        throw new CustomError({ code: 11002, source: `Invalid duplicate file ID(s): ${invalidIds.join(', ')}` });
      }

      const alreadyLinkedIds = duplicateFolders
        .filter(f => sourceFile.duplicate_folder?.some(df => df.id === f.id))
        .map(f => f.id);

      if (alreadyLinkedIds.length) {
        throw new Error(`Duplicate files already linked: ${alreadyLinkedIds.join(', ')}`);
      }

      // Step 3: Update `is_duplicate_file` and bind new links
      const updatedDuplicateFolders = duplicateFolders.map(folder => {
        // if (folder.is_duplicate_file) {
        //   throw new Error(`File: ${folder.folder_name} is already a duplicate`);
        // }

        return new Folder().bind({
          id: folder.id,
          is_duplicate_file: true
        });
      });

      // Step 4: Bind the duplicate_folder array in source file
      const updatedSourceFile = new Folder().bind({
        id: sourceFile.id,
        duplicate_folder: [
          ...(sourceFile.duplicate_folder || []).map(df => new Folder().bind({ id: df.id })),
          ...duplicateFolders.map(df => new Folder().bind({ id: df.id }))
        ]
      });

      // Step 5: Batch save everything
      await this.folderDbService.saveMultiple([...updatedDuplicateFolders, updatedSourceFile]);

      // Step 6: Audit log
      const audit_message = await this.i18n.handleAudit({
        actions: "duplicate_folder",
        original_file: sourceFile.folder_name,
        duplicate_file: duplicateFolders.map(f => f.folder_name).join(', ')
      }, "en");

      this.eventEmitter.emit('event.data.audit', {
        action: audit_message["message"],
        created_by,
        audit_type: AuditType.DOCUMENT,
        folder: sourceFile.id,
        folder_name: sourceFile.folder_name,
        color_code: audit_message["color_code"]
      });


      return res.status(200).send(this.i18n.handleSuccess(
        { actions: "duplicate", source: '' },
        "en",
        { added_duplicates: duplicateFolders.map(f => f.id) }
      ));
      
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async duplicatedFolderList(req,res) {
    try {
      const folder = await this.folderDbService.findOne({
        where: {
        id: req.params.id
      },
      relations: ["duplicate_folder"]
    })
    return res.status(200).send(
      this.i18n.handleSuccess(
        {
          actions: "retrived", source: "Duplicate file"
        },
        "en",
        folder["duplicate_folder"].length > 0 ? folder["duplicate_folder"] : []
      )
    )
    } catch (e) {
      return res.status(400).send(this.i18n.handleError(e?.message, "en"));
    }
  }

  async getDocumentTasks(req, res): Promise<any> {
    try {
      const folderId = req.params.id;
      const folder = await this.folderDbService.findOne({
        where: { id: folderId, is_active: true, entity_type: EntityType.DOCUMENT }
      })
      if (!folder) {
        throw new CustomError({ code: 11002, source: "Document" });
      }

      const userDivisions = await this.divisionDbService.find({
        where: [
          {
            accounts: { account: { id: req?.user?.id } },
            is_common: true,
            is_active: true,
            is_deleted: false
          },
          {
            accounts: { account: { id: req?.user?.id }, is_admin: true },
            is_active: true,
            is_deleted: false
          },
          {
            accounts: { account: { id: req?.user?.id }},
            is_active: true,
            is_deleted: false
          }
        ],
        relations: ["accounts", "accounts.account"],
      });
      
      const commonDivision = userDivisions.find(d => d.is_common);
      const allowedDivisionIds = userDivisions.map(d => d.id);
      const tasksList = await this.taskTableDbService.find({
        where: { folder: { id: folderId }, is_active: true,...(commonDivision ? {} : { division: { id: In(allowedDivisionIds) } }) },
        relations: ["folder", "file_type", "step", "user", "assigned_to", "task_notes", "task_history", "department", "status", 'division', "task_master", "watchers", "linked_task", "locked_by", "released_by"]
      })
      return res.status(200).send(
        this.i18n.handleSuccess(
          { actions: "retrived", source: "Document Tasks" },
          "en",
          tasksList
        )
      );
    } catch (error) {
      return res.status(400).send(this.i18n.handleError(error?.message, "en"));
    }
  }

}