import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import * as path from "path";
import * as fs from "fs";
import { FolderDbService } from 'src/common/db-services/folder.db-service';
import { Folder } from 'src/common/entities/folder.entity';
import { EntityType } from 'src/common/entities/entity-settings.entity';
import { SambaService } from '../samba/samba.service';
import { getFormattedDate } from 'src/utility/constants.utils';

@Injectable()
export class UploadsService {

    private readonly basePath: string;
    constructor(
        private readonly i18n: I18nIdmsService,
        private readonly configService: ConfigService,
        private readonly folderDbService: FolderDbService,
        private readonly sambaService: SambaService
    ) {
        this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
    }


    async uploadFile(req, res, file, redact,redact_with_annotations): Promise<any> {
        let user = req?.user;
        try {

            const { body } = req
            let findFolder = await this.folderDbService.findOne({ where: { folder_path: body?.folder_path }, relations: ["parent"] })
            if (!findFolder) {
                throw new CustomError({ code: 11002, source: "Folder" })
            }
            let removeLastPath = body?.folder_path.replace(/\/[^\/]+$/, '')
            // let addBasePath = path.join(this.basePath, removeLastPath);

            // if (!fs.existsSync(addBasePath)) {
            //     fs.mkdirSync(addBasePath, { recursive: true });
            // }
            const isExist = await this.sambaService.folderExists(removeLastPath);
            if (!isExist) {
              // fs.mkdirSync(root_path, { recursive: true });
              await this.sambaService.createDirectory(removeLastPath);
            }
            if (file) {
                // let date = getFormattedDate();
                await this.sambaService.writeFile(`${removeLastPath}`,`${file?.originalname}`,Buffer.from(file?.buffer))

                // await fs.writeFileSync(`${addBasePath}/${file?.originalname}`, Buffer.from(file?.buffer));
            }
            if (redact) {
                // let date = getFormattedDate();
                await this.sambaService.writeFile(`${removeLastPath}`,`${redact?.originalname}`,Buffer.from(redact?.buffer))

                // await fs.writeFileSync(`${addBasePath}/${redact?.originalname}`, Buffer.from(redact?.buffer));
            }

            if(redact_with_annotations){
                await this.sambaService.writeFile(`${removeLastPath}`,`${redact_with_annotations?.originalname}`,Buffer.from(redact_with_annotations?.buffer))
            }

            const updateDocument = new Folder().bind({
                id: findFolder?.id,
                annotations_document_path: file ? path.join(removeLastPath, file?.originalname) : findFolder?.annotations_document_path ? findFolder?.annotations_document_path : null,
                redact: redact ? path.join(removeLastPath, redact?.originalname) : findFolder?.redact_document_path  ? findFolder?.redact_document_path : null,
                redact_with_annotations: redact_with_annotations ? path.join(removeLastPath, redact_with_annotations?.originalname) : findFolder?.redact_with_annotations ? findFolder?.redact_with_annotations : null,
                updated_by: user?.id,
                is_annotations: true,
            });
            await this.folderDbService.save(updateDocument);
            let parentFolder = findFolder.parent;
            while (parentFolder) {
                if (!parentFolder.is_annotations) {
                    parentFolder.is_annotations = true;
                    await this.folderDbService.save(parentFolder);
                }
                const folder = await this.folderDbService.findOne({where: { id: parentFolder.id }, relations: ["parent"] })
                parentFolder = folder.parent
            }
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
}

