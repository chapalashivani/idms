import { Injectable } from "@nestjs/common";
import { FolderStructure } from "src/common/entities/folder-structure.entity";
import { FolderStructureDTO, FolderStructureListResponseDTO } from "./dto/folder-structure.dto";
import { I18nIdmsService } from "../i18n/i18nIdms.service";
import { DepartmentDbService } from "src/common/db-services/department.db-service";
import { FolderStructureDbService } from "src/common/db-services/folder-structure.db-service";
import { SearchInputDto } from "src/utility/search/search.input.dto";
import { PaginationMapper } from "src/utility/search/pagination.mapper";
import { OrderMapper } from "src/utility/search/order.mapper";
import { FilterMapper } from "src/utility/filter.mapper";
import { plainToInstance } from "class-transformer";
import { PaginationResponse } from "src/utility/search/pagination.response";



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
        console.log('coming here: ', node)
        console.log('coming here: ', node.name)
        const folder = new FolderStructure().bind({
            folder_name: node.name,
            version: version,
            parent: parent, // Parent entity
            is_root: parent === null, // Root folder if no parent
            department: departmentId,
            created_by: { id: created_by },
        });
        console.log('coming here 1: ', folder)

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

    async getFolderStructure(req, res, query): Promise<any> {
        try {
            const { id } = query;
    
            // Fetch all folders along with their parent, sub-folder, and department relationships
            const allFolders = await this.folderStructureDbService.find({
                relations: ['parent', 'sub_folder', 'department'],
            });
    
            if (!allFolders || allFolders.length === 0) {
                throw new Error('No folder structures found');
            }
    
            // Find the root folder based on the provided ID
            const rootFolder = allFolders.find((folder) => folder.id === id);
    
            if (!rootFolder) {
                throw new Error('Root folder structure not found');
            }
    
            // Recursive function to build the tree structure
            const buildTree = (folderId: string): any => {
                const folder = allFolders.find((f) => f.id === folderId);
                if (!folder) return null;
    
                return {
                    id: folder.id,
                    name: folder.folder_name,
                    parentId: folder.parent?.id || null,
                    children: folder.sub_folder.map((child) => buildTree(child.id)),
                };
            };
    
            // Build the tree starting from the root folder
            const folderTree = buildTree(rootFolder.id);
    
            // Prepare the response
            const response = {
                rootFolderName: rootFolder.folder_name,
                version: rootFolder.version,
                department: {
                    id: rootFolder.department.id,
                    name: rootFolder.department.department_name,
                },
                folderTreeData: folderTree,
            };
    
            // Return the successful response
            return res.status(200).send(
                this.i18n.handleSuccess(
                    { actions: 'retrieve', source: 'FolderStructure' },
                    'en',
                    response
                )
            );
        } catch (error) {
            return res.status(400).send(this.i18n.handleError(error?.message, 'en'));
        }
    }
    
    async listFolderStructures(req,res,param: SearchInputDto, body) {
        try {
          const pagination = PaginationMapper(param);
          const order = OrderMapper(param);
          const filter_input = body?.filter ? { ...body.filter } : {};
          filter_input.search_by = "version";
          const filters = FilterMapper(filter_input, param);
          const rootFolderFilter = { ...filters, is_root: true };
          const { skip, take } = pagination;
          const searchFilter: any = {
            where:rootFolderFilter,
            skip,
            take,
            order,
            relations: ["created_by", "department"],
          };
          const [data, total] =
            await this.folderStructureDbService.findAndCount(searchFilter);
          const transformedData = plainToInstance(FolderStructureListResponseDTO, data, {
            excludeExtraneousValues: true,
          });
          const send_data = { data: transformedData, total, pagination };
          return res
            .status(200)
            .send(
              this.i18n.handleSuccess(
                {actions:"retrived",source:"FolderStructure"},
                "en",
                PaginationResponse(send_data)
              )
            );
        } catch (e) {
          return res.status(400).send(this.i18n.handleError(e?.message, "en"));
        }
    }

}