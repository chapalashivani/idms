import { Body, Controller, Get, Param, Post, Req, Res } from '@nestjs/common';
import { SambaService } from './samba.service';
import { Request,Response } from "express";
import * as mime from 'mime-types';
import * as fs from 'fs';
import { SocketGateway } from '../socket/socket.gateway';
import { SocketService } from '../socket/socket.service';
import { SOCKET_MESSAGE } from 'src/utility/constants.utils';
@Controller('samba')
export class SambaController {
  constructor(
    private readonly sambaService: SambaService,
    private socketGateway: SocketGateway,
    private readonly socketService: SocketService,
  ) {}

 

  @Post('create-directory/:directory')
  async createDirectory(
    @Param('directory') directory: string,
  ) {
    try {
      await this.sambaService.createDirectory(directory);
      return { message: `Directory ${directory} created` };
    } catch (error) {
      return { message: `Failed to create directory: ${error.message}` };
    }
  }

  @Get('view-file')
  async viewFile(
    @Req() req: Request,
    @Res() res: Response,
    @Body() body: any
  ) {
    try {
      const {buffer,localPath} = await this.sambaService.readFile(`${req.query.path}`);
      await fs.unlinkSync(localPath);
      // res.set({
      //   'Content-Type': 'application/pdf',  // Adjust based on file type
      //   'Content-Disposition': `inline; filename="${filePath.split('/').pop()}"`,
      // });
      // const mimeType = mime.lookup(`${req.query.path}`) || 'application/pdf';

      // Set response headers
      const mimeType = mime.lookup(req.query.path) || 'application/octet-stream';

      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', 'inline'); // Open in browser
      res.send(buffer);
      // return res.status(200).send(fileStream)
    } catch (error) {
      return res.status(400).send({ message: `Failed to create directory: ${error}` });
    }
  }

  @Post('close-file-loader/:id')
  async openFileLoader(
    @Req() req: Request,
    @Res() res: Response,
    @Param("id") accountId: string,
    @Body() body: any
  ) {
    try {
      console.log('close-file')
      let socketsesssion = await this.socketService.getSessions({
        user:{
          id:accountId
        }
      });
      console.log('close-file')
      await this.socketGateway.handleMessage({user_id: accountId},socketsesssion.map(i=>i.id),SOCKET_MESSAGE?.CLOSE_PDF_VIEWER_LOADER);
      // return await this.sambaService.closeFileLoader(req,res,body)
      return res.send({ message: `Pdf closed` });
    } catch (error) {
      return res.status(400).send({ message: `Failed to create directory: ${error}` });
    }
  }

}
