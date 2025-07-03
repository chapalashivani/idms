import { Injectable } from '@nestjs/common';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { MarkedPageDbService } from 'src/common/db-services/marked-page.db-service';
import { MarkedPageCreateDTO } from './dto/marked-page.dto';
import { MarkedPage } from 'src/common/entities/marked-page.entity';
import { Folder } from 'src/common/entities/folder.entity';
import * as fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { FolderDbService } from 'src/common/db-services/folder.db-service';
import { ConfigService } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import { MarkedPageListResponseDto } from './types/marked-page.type';
import { PageMarkerDbService } from 'src/common/db-services/page-marker.db-service';
import { In } from 'typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditType } from 'src/common/entities/audit.entity';
@Injectable()
export class MarkedPageService {
    private readonly basePath: string;
    constructor(
        private readonly markedPageDbService: MarkedPageDbService,
        private readonly folderDbService: FolderDbService,
        private readonly i18n: I18nIdmsService,
        private readonly configService: ConfigService,
        private readonly pageMarkerDbService: PageMarkerDbService,
        private eventEmitter: EventEmitter2,
    ) {
        this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
    }

    async create(req, res): Promise<any> {
        try {
            const { body } = req;
            const folder = await this.folderDbService.findOne({ where: { id: body?.folder, is_active: true, is_deleted: false } })

            if (!folder) {
                throw new CustomError({ code: 11002, source: "Folder" });
            }

            let markedFileBind = new MarkedPage().bind({
                ...body,
                folder: new Folder().bind({ id: body?.folder }),
                created_by: req?.user?.id
            });
            const createMarkedPage = await this.markedPageDbService.save(markedFileBind);

            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "create", source: 'Marked Page' }, "en", {
                        id: createMarkedPage?.id,
                    })
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async findDocumentSplit(req, res): Promise<any> {
        try {

            const folder = await this.folderDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false } })

            if (!folder) {
                throw new CustomError({ code: 11002, source: "Folder" });
            }

            let findMarkedPages = await this.markedPageDbService.find({
                where: {
                    folder: {
                        id: req?.params.id
                    }
                },
                relations:['page_mark','created_by'],
                order: {
                    page_number: "asc"
                }
            })
            const transformedData = plainToInstance(MarkedPageListResponseDto, findMarkedPages, {
                excludeExtraneousValues: true,
            });
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "create", source: 'Marked Page' }, "en", transformedData)
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async uploadFile(req, res): Promise<any> {
        let user = req?.user;
        try {

            const { body } = req
            let findFolder = await this.folderDbService.findOne({ where: { id: body?.folder, is_active: true, is_deleted: false } })
            if (!findFolder) {
                throw new CustomError({ code: 11002, source: "Folder" })
            }

            // const pdfBuffer = fs.readFileSync(req?.file?.buffer);
            this.uploadFileToSplit(req?.file, body?.folder,null);
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess(
                        { actions: "update", source: "Folder" },
                        user?.language,
                        { id: findFolder?.id }
                    )
                );
        } catch (err) {
            return res.status(400).send(this.i18n.handleError(err?.message, user?.language));
        }
    }

    async uploadFileToSplit(file, folder_id,root_folder_id) {
        try {
            const pdfDoc = await PDFDocument.load(file?.buffer);
            const totalPages = pdfDoc.getPageCount();
            let markedFileBind = []
            for (let i = 0; i < totalPages; i++) {
                const newPdf = await PDFDocument.create();
                const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
                newPdf.addPage(copiedPage);

                const pdfBytes = await newPdf.save();

                markedFileBind.push(new MarkedPage().bind({
                    folder: new Folder().bind({ id: folder_id }),
                    page_number: i + 1,
                    page_buffer: Buffer.from(pdfBytes),
                    page_name: `Page-${i + 1}-${file?.originalname}`,
                    root_folder:root_folder_id
                }))
            }
            const createMarkedPage = await this.markedPageDbService.saveMultiple(markedFileBind);
            this.updatePageCount(folder_id,totalPages)
            return;
        } catch (err) {
            throw new CustomError({ message: err })
        }
    }

    async renameFile(file_id, file_name): Promise<any> {
        try {
            const findMarkedPage = await this.markedPageDbService.find({ where: { folder: { id : file_id }, is_active: true, is_deleted: false } })
            if (!findMarkedPage) {
                throw new CustomError({ code: 11002, source: "Marked Page" })
            }
            let markedPageBind = []
            for (const marked_page of findMarkedPage) {
                markedPageBind.push(new MarkedPage().bind({
                    id: marked_page.id,
                    page_name: `Page-${marked_page.page_number}-${file_name}`,
                }))
            }
            await this.markedPageDbService.saveMultiple(markedPageBind);
        } catch (err) {
            throw new CustomError({ message: err })
        }
    }

    async updatePageCount(document_id,totalPages) {
        try {
            
            let findFolderAncestors = await this.folderDbService.findAncestors(
                {
                  where: { is_active: true, id: document_id },
                  relations: ["created_by", "parent"],
                }
            );
            let folder=[]
            folder.push({
                id:document_id,
                pages_count:findFolderAncestors.pages_count + totalPages || 0
            },{
                id:findFolderAncestors?.id,
                pages_count:findFolderAncestors.pages_count + totalPages || 0
            });
            let current = findFolderAncestors.parent;

            while (current) {
                current.pages_count = (current.pages_count || 0) + totalPages;
                folder.push({
                    id:current.id,
                    pages_count:current.pages_count
                })
                current = current.parent;
            }
            await this.folderDbService.saveMultiple(folder);
            return;
        } catch (err) {
            throw new CustomError({ message: err })
        }
    }

    async updateOldFolderPageCount(folder_id,totalPages) {
        try {
            let findFolderAncestors = await this.folderDbService.findAncestors(
                {
                  where: { is_active: true, id: folder_id },
                  relations: ["created_by", "parent"],
                }
            );
            let folder=[]
            folder.push({
                id:folder_id,
                pages_count:findFolderAncestors.pages_count - totalPages || 0
            },{
                id:findFolderAncestors?.id,
                pages_count:findFolderAncestors.pages_count - totalPages || 0
            });
            let current = findFolderAncestors.parent;

            while (current) {
                current.pages_count = (current.pages_count || 0) - totalPages;
                folder.push({
                    id:current.id,
                    pages_count:current.pages_count
                })
                current = current.parent;
            }
            await this.folderDbService.saveMultiple(folder);
            return;
        } catch (err) {
            throw new CustomError({ message: err })
        }
    }
    async updateMarkedPage(file_id, markedPage, rootFolderId): Promise<any> {
        let markedFileBind = []
        for (const marked_page of markedPage) {
            markedFileBind.push(new MarkedPage().bind({
                id: marked_page.id,
                root_folder: rootFolderId
            }));
        }
        await this.markedPageDbService.saveMultiple(markedFileBind);
        const marked_page = await this.markedPageDbService.find({where: { folder: { id: file_id }, is_active: true, is_deleted: false }});
        const folder = await this.folderDbService.findOne({ where: { id: file_id, is_active: true, is_deleted: false }, relations: ['parent'] })
        await this.updatePageCount(folder.parent.id, marked_page.length);
    }

    async findOne(req, res): Promise<any> {
        try {

            const findMarkedPage = await this.markedPageDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false },relations:['page_mark','created_by']})

            if (!findMarkedPage) {
                throw new CustomError({ code: 11002, source: "Marked Page" });
            }
            const transformedData = plainToInstance(MarkedPageListResponseDto, findMarkedPage, {
                excludeExtraneousValues: true,
            });
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "retrived", source: 'Marked Page' }, "en", transformedData)
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async openSplittedFile(req, res): Promise<any> {
        try {

            const findMarkedPage = await this.markedPageDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false } })

            if (!findMarkedPage) {
                throw new CustomError({ code: 11002, source: "Marked Page" });
            }
            return res.send(findMarkedPage?.page_buffer)
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async updatePageMark(req, res): Promise<any> {
        const user = req?.user;
        try {
            const {body} = req;
            const findMarkedPage = await this.markedPageDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false }, relations: ['folder'] })

            if (!findMarkedPage) {
                throw new CustomError({ code: 11002, source: "Marked Page" });
            }

            const findPageMark = await this.pageMarkerDbService.findOne({ where: { id: body?.page_mark,is_active: true, is_deleted: false }})

            if (!findPageMark) {
                throw new CustomError({ code: 11002, source: "Page Mark" });
            }

            const markedPageBind = new MarkedPage().bind({
                id:req?.params?.id,
                page_mark:findPageMark?.id,
                updated_by:user?.id,
                is_marked:true
            })

            const saveMarkedPage = await this.markedPageDbService.save(markedPageBind);
            let audit_message = await this.i18n.handleAudit(
                {
                  actions: "page_marked",
                  page_number:findMarkedPage.page_number, 
                  folder_name:findMarkedPage.folder.entity_type === 'document' ? findMarkedPage.folder.display_folder_name : findMarkedPage.folder.folder_name,
                  marker_label:findPageMark.marker_label
                }, "en"
              )
        
              const auditContent = {
                message: audit_message["message"],
                color_code: audit_message["code"],
              };
      
            // const action = `Page <b>${findMarkedPage.page_number}</b> in the <b>${findMarkedPage.folder.entity_type === 'document' ? findMarkedPage.folder.display_folder_name : findMarkedPage.folder.folder_name}</b> document is marked as <b>${findPageMark.marker_label}</b>`
            this.eventEmitter.emit('event.data.audit', {
                action: auditContent.message,
                created_by: req?.user.id,
                audit_type: AuditType.MARKED_PAGE,
                folder: findMarkedPage?.folder?.id,
                folder_name: findMarkedPage?.folder?.display_folder_name || findMarkedPage?.folder?.folder_name,
                file_number: findMarkedPage?.folder?.file_number,
                code:auditContent.color_code
            });
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "update", source: 'Marked Page' }, "en", {id:saveMarkedPage?.id})
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, user?.language));
        }
    }

    async removePageMark(req, res): Promise<any> {
        const user = req?.user;
        try {
            const findMarkedPage = await this.markedPageDbService.findOne({ where: { id: req?.params.id, is_active: true, is_deleted: false } })

            if (!findMarkedPage) {
                throw new CustomError({ code: 11002, source: "Marked Page" });
            }

            const markedPageBind = new MarkedPage().bind({
                id:req?.params?.id,
                page_mark: null,
                updated_by:user?.id,
                is_marked:false
            })

            const saveMarkedPage = await this.markedPageDbService.save(markedPageBind);
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "update", source: 'Marked Page' }, "en", {id:saveMarkedPage?.id})
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, user?.language));
        }
    }
}
