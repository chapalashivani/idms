import { Injectable } from '@nestjs/common';
import { DepartmentDbService } from 'src/common/db-services/department.db-service';
import { FolderDbService } from 'src/common/db-services/folder.db-service';
import { CustomError, I18nIdmsService } from '../i18n/i18nIdms.service';
import { FolderStructureDbService } from 'src/common/db-services/folder-structure.db-service';
import { ConfigService } from '@nestjs/config';
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class FolderService {
    private readonly basePath: string;
    constructor(
        private readonly configService: ConfigService,
        private readonly folderDbService: FolderDbService,
        private readonly folderStructureDbService: FolderStructureDbService,
        private readonly departmentDbService: DepartmentDbService,
        private readonly i18n: I18nIdmsService,
    ) { this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");}


    async createFolderStructure(req, res): Promise<any> {
        try{

            const { claim_number, claimant_name, sub_claim, department } = req?.body;

            const existingClaimFolder = await this.folderDbService.findOne({
                where: { folder_name: `${claim_number}-${claimant_name}` },
            });

            if (existingClaimFolder) {
                throw new CustomError({code:110011, source:`${claim_number}`})
            }

            const departmentEntity = await this.departmentDbService.findOne({
                where: { id: department,is_active:true,is_deleted:false  },
            });
            if (!departmentEntity) {
                throw new CustomError({ code: 11002, source: 'Department' })
            }

            const folderStructure = await this.folderStructureDbService.findOne({
                where: { is_active:true, department: { id : department },is_root:true},
                relations: ['created_by','department'],
                depth:1
            });

            if (!folderStructure) {
                throw new CustomError({ code: 11002, source: "Folder Structure" });
            }

            const folderPath = path.join(
                this.basePath,
                `${claim_number}-${claimant_name}`
              );
            if (!fs.existsSync(folderPath)) {
                fs.mkdirSync(folderPath, { recursive: true });
            }

            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'retrived', source: 'Folder Structure' },
                    'en',
                    folderStructure
                )
            );

        } catch(error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }
}
