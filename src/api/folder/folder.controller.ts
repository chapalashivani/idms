import { Get, Req, Body, Query, Controller, HttpException, 
    HttpStatus, Post, UseGuards, Param, ConflictException, 
    NotFoundException, UnauthorizedException, Delete, HttpCode } from "@nestjs/common";
import { ApiSecretGuard } from "src/api/auth/api-secret.guard";
import { FolderService } from "./folder.service";
import { CreateFolderDto, FolderStructureInfoDTO, SearchClaimDto, CreateFolderNotesDto, GetNotesDto, GetBasicInformationDto, EditNotesDto, CreateSubFolderTreeDto, GetSubFolderTreeDto, RenameFolderDto } from "./dto/folder.dto";
import { FolderStructureInfoEntity } from "./entity/folder.entity";
import { JwtAuthGuard } from "src/api/auth/jwt-auth.guard";
import { DeleteNoteDto } from "src/api/file/dto/file.dto";

@UseGuards(ApiSecretGuard)
@Controller('folder')
export class FolderController {

    constructor(
        private readonly folderService: FolderService
    ){}
    
    // settings/Structure Info
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @Post('/settings/createStructureInfo')
    async createFolderTreeStructureInfo( @Req() request: any, @Body() folderStructureInfo: FolderStructureInfoDTO ):Promise<any>{
        
        try{

            const user = request.user;

            // if (user.group !== 'admin') {
            //     throw new UnauthorizedException('Access denied: only admins can access this resource');
            // }    

            const { folderTreeData, version } = folderStructureInfo;

            await this.folderService.createFolderStructureInfo(folderTreeData, version);

            return { status: 200, message: `Structure Info created successfully with version ${version}` };

        }catch(error){

            if( error instanceof ConflictException ){
                throw new HttpException(
                    `Version ${folderStructureInfo.version} already exists. Please use a unique version`,
                    HttpStatus.CONFLICT
                );
            }

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
        
    }

    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @Get('/settings/getAllStructureInfo')
    async getAllFolderTreeStructureInfo( @Req() request: any ):Promise<any>{

        try{

            const user = request.user;

            if (user.group !== 'admin') {
                throw new UnauthorizedException('Only admins can access this resource');
            }  

            const data = await this.folderService.getFolderStructureDetails();

            return { status: 200, data: data };

        }catch(error){
            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @Get('/settings/getStructureInfo')
    async getStructureInfo( @Req() request: any, @Query('version') version: string ):Promise<any>{

        try{
            
            const user = request.user;

            if (user.group !== 'admin') {
                throw new UnauthorizedException('Access denied: only admins can access this resource');
            }

            const data = await this.folderService.getFolderByVersion(version);

            return { status: 200, data: data };

        }catch(error){

            if( error instanceof NotFoundException ){
                throw new HttpException(
                    `No data with ${version} exists`,
                    HttpStatus.NOT_FOUND
                )
            }

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @Post('/create')
    async createFolder( @Body() createFolderDto: CreateFolderDto ):Promise<any>{

        try{

            const folder = await this.folderService.createFolder(createFolderDto);

            return {
                status: 200,
                message: 'Folder created successfully'
            }

        }catch(error){
            
            if( error instanceof ConflictException ){
                throw new HttpException(
                    error.message,
                    HttpStatus.CONFLICT
                );
            }

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    @Delete('/delete')
    async deleteFolder( @Req() request: any, @Query('folderId') folderId: string ){

        try{

            const user = request.user;

            if (user.group !== 'admin') {
                throw new UnauthorizedException('Access denied: only admins can access this resource');
            }

            const message = await this.folderService.deleteFolder(folderId);

            return { status: 200, message: message };

        }catch(error){
            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    @HttpCode(HttpStatus.OK)
    // @UseGuards(JwtAuthGuard)
    @Post('/createClaimFolderTree')
    async createClaimFolder(
        @Req() request: any,
        // @Body('claimNumber') claimNumber: string,
        // @Body('version') version: string,
        @Body() requestBody: any
    ): Promise<any> {
        try{

            // console.log('entering function createClaimFolderTree')
            const { claimNumber, version } = requestBody;

            // const user = request.user;

            // if (user.group !== 'admin') {
            //     throw new UnauthorizedException('Access denied: only admins can access this resource');
            // }

            await this.folderService.createClaimFolder(claimNumber, version);

            return { status: 200, message: 'Folder created' };

        }catch(error){
            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @Get('/claimTree')
    async getClaimTreeStructure( @Query('claimNumber') claimNumber: string ):Promise<any>{

        try{

            if(!claimNumber){
                throw new NotFoundException('Claim number is required');
            }
    
            const treeStructure = await this.folderService.getClaimTreeStructure(claimNumber);
    
            return { status: 200, data: treeStructure };

        }catch(error){
            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
        
    }

    @HttpCode(HttpStatus.OK)
    @Get('/latestClaims')
    async getLatestClaimNumbers():Promise<any>{
        try{

            const latestClaimNumbers: string[] = await this.folderService.getLatestClaimNumbers();

            return { status: 200, data: latestClaimNumbers };

        }catch(error){
            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    @HttpCode(HttpStatus.OK)
    @Get('/searchClaim')
    async getSingleClaim( @Req() request: any,  @Query() searchClaimDto: SearchClaimDto ):Promise<any>{

        try{

            const { claimNumber } = searchClaimDto;

            const fetchedClaim = await this.folderService.searchClaimNumber(
                claimNumber
            );

            return { status: 200, data: fetchedClaim };

        }catch(error){

            if( error instanceof NotFoundException){
                throw new HttpException(
                    error.message,
                    HttpStatus.NOT_FOUND
                )
            }

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @Post('/create_note')
    async addNote( @Req() request: any, @Body() createNotesDto: CreateFolderNotesDto ):Promise<any>{
        try{

            const { folderId, title, description, updatedBy,  } = createNotesDto; 
            // parentType

            const result = await this.folderService.addNote( folderId, title, description, updatedBy );

            return {
                statusCode: 200,
                message: 'Note added successfully'
            }

        }catch(error){

            if( error instanceof NotFoundException ){
                throw new HttpException(
                    error.message,
                    HttpStatus.NOT_FOUND
                )
            }

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @Post('/edit_note')
    async editNote( @Req() request: any, @Body() editNotesDto: EditNotesDto ):Promise<any>{
        try{

            const { note_id } = editNotesDto;

        }catch(error){

            if( error instanceof NotFoundException ){
                throw new HttpException( 'Note not found', HttpStatus.NOT_FOUND )
            }

            throw new HttpException('Note not found', HttpStatus.INTERNAL_SERVER_ERROR)

        }
    }

    @HttpCode(HttpStatus.OK)
    @Get('/get_notes')
    async getFolderNotes( @Req() request: any, @Query() getFolderNotesParams: GetNotesDto ):Promise<any>{

        try{

            const { folderId } = getFolderNotesParams;

            const result = await this.folderService.getFolderNotes( folderId );

            return {
                status: 200,
                data: result
            }

        }catch(error){

            if( error instanceof NotFoundException ){
                throw new HttpException(
                    error.message,
                    HttpStatus.NOT_FOUND
                )
            }

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    @HttpCode(HttpStatus.OK)
    @Delete('/delete_note')
    async deleteFolderNote( @Req() request: any, @Query() deleteFolderNoteDto: DeleteNoteDto ):Promise<any>{
        try{

            const { noteId } = deleteFolderNoteDto;

            await this.folderService.deleteFolderNote(noteId);

            return { status: 200, message: 'Note deleted successfully' }

        }catch(error){

            if( error instanceof NotFoundException )

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }
    
    @HttpCode(HttpStatus.OK)
    @Get('/basic_information')
    async getBasicInformation( @Req() request: any, @Query() basicInformation: GetBasicInformationDto ):Promise<any>{
        try{

            const { claimNumber } = basicInformation;

            const data = await this.folderService.getBasicInformation(claimNumber);
            
            return {
                status: 200,
                data: data
            }

        }catch(error){

            if( error instanceof NotFoundException ){
                throw new HttpException(
                    error.message,
                    HttpStatus.NOT_FOUND
                )
            }

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @Get('/get_sub_folder_tree')
    async getSubFolderTreeStructure( @Req() request: any, @Query() getSubFolderTreeDto: GetSubFolderTreeDto ):Promise<any>{
        try{

            const { claim_number, sub_folder_type } = getSubFolderTreeDto;

            const subFolderTree = await this.folderService.getSubFolderTreeStructure( claim_number, sub_folder_type);

            return {
                statusCode: 200,
                data: subFolderTree
            }

        }catch(error){

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @Post('/rename_folder')
    async renameFolder( @Req() request: any, @Body() renameFolderDto: RenameFolderDto ):Promise<any>{
        try{

            const { folder_id, folder_new_name } = renameFolderDto;

            await this.folderService.renameFolder( folder_id, folder_new_name );

            return {
                statusCode: HttpStatus.OK,
                data: `Folder renamed to ${folder_new_name}`
            };

        }catch( error ){

            if( error instanceof NotFoundException ){
                throw new HttpException( error.message, HttpStatus.NOT_FOUND )
            }

            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    @HttpCode(HttpStatus.OK)
    @Post('/create_subfolder_tree')
    async createSubFolderTree( @Req() request: any, @Body() createSubFolderTreeDto: CreateSubFolderTreeDto ):Promise<any>{
        try{

            const { version_no, claim_number, parent_id, sub_folder_type, custom_data } = createSubFolderTreeDto;

            await this.folderService.createSubFolderTree( version_no, claim_number, parent_id, sub_folder_type, custom_data );

            return {
                statusCode: 200,
                message: 'Folder tree created successfully'
            }
        
        }catch(error){
            throw new HttpException(
                error.message,
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
    }

    // @HttpCode(HttpStatus.OK)
    // @Post('/create_subfolder_tree')
    // async createSubfolderTree( @Req() request: any, @Body() body: CreateSubFolderTreeDto ): Promise<void>{

    //     try{

    //         const { claim_number, sub_folder_type, custom_data  } = body;

    //         // await this.folderService.createSubFolderTree( claim_number, sub_folder_type, custom_data );

    //         if( custom_data ){
    //             const rootFolder = await this.folderService.getClaimTreeStructure(claim_number);
    //             await this.folderService.createSubFolderTree(
    //                 rootFolder,
    //                 rootFolder.folderId,
    //                 claim_number,
    //                 custom_data
    //             )
    //         }

    //     }catch(error){

    //     }
    // }

}