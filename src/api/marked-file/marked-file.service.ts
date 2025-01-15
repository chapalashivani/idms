import { Injectable } from '@nestjs/common';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { MarkedFileDbService } from 'src/common/db-services/marked-files.db-service';
import { MarkedFileCreateDTO } from './dto/marked-file.dto';
import { MarkedFiles } from 'src/common/entities/marked-files.entity';
import { Folder } from 'src/common/entities/folder.entity';
import * as fs from 'fs';
import { PDFDocument } from 'pdf-lib';
import { FolderDbService } from 'src/common/db-services/folder.db-service';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class MarkedFileService {
    private readonly basePath: string;
    constructor(
        private readonly markedFileDbService: MarkedFileDbService,
        private readonly folderDbService: FolderDbService,
        private readonly i18n: I18nIdmsService,
        private readonly configService: ConfigService
    ) {
        this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
     }

    async create(req, res): Promise<any> {
        try {
            const { body } = req;
            let markedFileBind = new MarkedFiles().bind({
                ...body,
                folder: new Folder().bind({ id: body?.folder }),
                created_by: req?.user?.id
            });
            const createMarkedFile = await this.markedFileDbService.save(markedFileBind);

            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "create", source: 'Marked File' }, "en", {
                        id: createMarkedFile?.id,
                    })
                );
        } catch (e) {
            return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

    async findOne(req, res): Promise<any> {
        try {
            let findMarkedFiles = await this.markedFileDbService.findOne({ 
                where: { 
                    folder: {
                        id : req?.params.id 
                    }
                } 
            })
            return res
                .status(200)
                .send(
                    this.i18n.handleSuccess({ actions: "create", source: 'Marked File' }, "en", findMarkedFiles)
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
            this.uploadFileToSplit(req?.file,body?.folder);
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

    async uploadFileToSplit(file,folder_id) {
        try {  
            const pdfDoc = await PDFDocument.load(file?.buffer);
            const totalPages = pdfDoc.getPageCount();
            let markedFileBind = []
            for (let i = 0; i < totalPages; i++) {
                const newPdf = await PDFDocument.create();
                const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
                newPdf.addPage(copiedPage);

                const pdfBytes = await newPdf.save();

                markedFileBind.push(new MarkedFiles().bind({
                    folder: new Folder().bind({ id: folder_id }),
                    page_number: i + 1,
                    page_buffer: Buffer.from(pdfBytes),
                    page_name: `Page-${i + 1}-${file?.originalname}`
                }))
            }
            const createMarkedFile = await this.markedFileDbService.saveMultiple(markedFileBind);
            return ;
        } catch(err) {
            throw new CustomError({message:err})
        }
    }
}
