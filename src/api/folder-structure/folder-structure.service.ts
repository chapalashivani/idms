import { Injectable } from "@nestjs/common";
import { FolderStructure } from "src/common/entities/folder-structure.entity";
import { FolderStructureDTO } from "./dto/folder-structure.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { FolderStructureDbService } from "src/common/db-services/folder-structure.db-service";



@Injectable()
export class FolderStructureService {

    constructor(
        private readonly folderStructureDbService: FolderStructureDbService,
        private readonly departmentDbService: DepartmentDbService,
        private readonly i18n: I18nIdmsService,
    ){}

    async createFolderStructure(req, res, body: FolderStructureDTO):Promise<any>{

        try{

            const { rootFolderName, version, departmentId, folderTreeData } = body;

            if (!folderTreeData || typeof folderTreeData !== "object") {
                throw new Error("Invalid folderTreeData provided");
            }

            const departmentEntity  = await this.departmentDbService.findOne({
                where: { id: departmentId },
            });
            if(!departmentEntity){
                throw new Error('Department not found')
            }

            const processedTree = await this.processFolderTree(
                folderTreeData,
                null,
                version,
                departmentEntity,
                req?.user?.id
            );

            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'create', source: 'FolderStructure' },
                    "en",
                    { rootFolderName, folderTree: processedTree }
                )
            );

        }catch(error){
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }

    }

    private async processFolderTree(
        node: any,
        parent: FolderStructure | null,
        version: string,
        departmentId: string,
        created_by: string
    ):Promise<any>{

        // const savedNodes: any[] = [];

        const folder = new FolderStructure().bind({
            folder_name: node.name,
            version: version,
            parent: parent, // Parent entity
            is_root: parent === null, // Root folder if no parent
            department: departmentId,
            created_by: { id: created_by },
        });

        const savedFolder = await this.folderStructureDbService.save(folder);

        const children = node.children?.length
        ? await Promise.all(
        node.children.map((childNode) =>
            this.processFolderTree(childNode, savedFolder, version, departmentId, created_by)
        )
        )
        : [];

        return {
            id: savedFolder.id,
            name: savedFolder.folder_name,
            parentId: savedFolder.parent?.id || null,
            children: children,
        };

    }

}