import { Injectable, NotFoundException, StreamableFile } from '@nestjs/common';
// import * as SMB2 from 'smb2';
// import * as SMB3 from 'n8n-nodes-smb2';
// const SMB = require('samba-client');
import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import { exec, spawn } from 'child_process';
import { FolderDbService } from 'src/common/db-services/folder.db-service';
import { PdfTimerService } from '../pdf-timer/pdf-timer.service';
// import { Readable } from 'stream';
@Injectable()
export class SambaService {
  private smbClient;
  private readonly basePath: string;
  constructor(
    private readonly configService: ConfigService,
    private readonly folderDbService: FolderDbService,
    private readonly pdfTimerService: PdfTimerService
  ) {
    this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
  }

  async execute(command: string, args: string[], workingDir?: string): Promise<string> {
    const samba = await this.configService.get("samba");
    const cmd = `smbclient //${samba?.host}/${samba?.secure} -U ${samba?.username}%${samba?.password} -c '${command} ${args.join(" ")}'`
  
    // if (workingDir) {
    //   cmd.push(`-D "${workingDir}"`);
    // }
  
    return new Promise((resolve, reject) => {
        exec(cmd, (error, stdout, stderr) => {
        if (error) {
          reject(`Error: ${stderr || error.message}`);
        } else {
          // console.log(stdout,"stdout")
          resolve(stdout.trim());
        }
      });
    });
  }

  async renameFile(oldPath: string, newPath: string) {
    try {
      oldPath = oldPath.split('/').map(segment => {
            if (segment.includes(' ')) {
                return `"${segment}"`;
            }
            return segment;
          }).join('/');
      
          newPath = newPath.split('/').map(segment => {
            if (segment.includes(' ')) {
                return `"${segment}"`;
            }
            return segment;
          }).join('/');
      return await this.execute(
        "rename",
        [`${this.basePath}/${oldPath}`, `${this.basePath}/${newPath}`]
      );
    }catch(error){
      throw new Error(`Failed to create directory: ${error.message}`);
    }
  }
 
  // // Check if a folder exists
  async folderExists(directoryPath: string): Promise<boolean> {
    try {
      await this.execute("dir", [`${this.basePath}/${directoryPath}`]);
      return true;
      // const output = await this.execute('ls',[`${directoryPath}`]);
      // if (output.includes("NT_STATUS_OBJECT_NAME_NOT_FOUND")) {
      //   return false; // Directory does not exist
      // }
      // if (output.includes("NT_STATUS_FILE_IS_A_DIRECTORY")) {
      //   return true; // It is a valid directory
      // }
      // return output.trim().length > 0; // If output is not empty, directory exists
    } catch (error) {
      return false; // Assume directory does not exist on error
    }
  }

   // // Create a directory
   async createDirectory(dirpath: string): Promise<void> {
    try {

      dirpath = dirpath.split('/').map(segment => {
        if (segment.includes(' ')) {
            return `"${segment}"`;
        }
        return segment;
      }).join('/');
      await this.execute("mkdir", [`${this.basePath}/${dirpath}`]);
    } catch (error) {
      throw new Error(`Failed to create directory: ${error.message}`);
    }
  }

  async writeFile(remotePath: string,filename:string,buffer): Promise<void> {
    try {
      let localPath = path.join(__dirname, '../../../', `uploads/${filename}`)
      // path.join(__dirname,`./uploads/${filename}`)
      await fs.writeFileSync(localPath,buffer);
      remotePath = `${remotePath}/${filename}`;
      // remotePath = remotePath.split('/').map(segment => {
      //   if (segment.includes(' ')) {
      //       return `"${segment}"`;
      //   }
      //   return segment;
      // }).join('/');

      // \"${this.basePath}/${sourcePath}\"
      await this.execute("put", [`"${localPath}"`,`"${this.basePath}/${remotePath}"`])
      // await this.execute("put", [localPath,`"${this.basePath}/${remotePath}"`])
      // console.log(data,"data")
      await fs.unlinkSync(localPath);
    } catch (error) {
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  async writeFileToFolder(remotePath: string,localPath:string): Promise<void> {
    try {
      await this.execute("put", [`"${localPath}"`,`"${this.basePath}/${remotePath}"`])
      await fs.unlinkSync(localPath);
    } catch (error) {
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  async readFile(filePath): Promise<any> {
    try {
      // let filePath = req.query.path;
      let safePath = filePath.replace(/\\/g, '/');

      const { dir, name, ext } = path.parse(safePath);
      // let localPath = path.join(__dirname,`../../../uploads/${name}${ext}`)
      let localPath = path.join(__dirname, '../../../', `uploads/${name}${ext}`)
      // safePath = safePath.split('/').map(segment => {
      //   if (segment.includes(' ')) {
      //       return `"${segment}"`;
      //   }
      //   return segment;
      // }).join('/');
      // let data = await this.execute("get", [`"${this.basePath}/${filePath}"`,`"${localPath}"`]);
      safePath = safePath.split('/').map(segment => {
        if (segment.includes(' ')) {
            return `"${segment}"`;
        }
        return segment;
      }).join('/');
      let data = await this.execute("get", [`"${this.basePath}/${filePath}"`,localPath]);
      let buffer = await fs.readFileSync(localPath)
      return {buffer,localPath};
    } catch (error) {
      throw new Error(`Failed to create directory: ${error}`);
    }
  }

  async downloadFile(remoteFilePath: string, localFilePath: string): Promise<any> {
    try {
      let safePath = remoteFilePath.replace(/\\/g, '/');
      const { dir, name, ext } = path.parse(safePath);
      let localPath = path.join(localFilePath, `${name}${ext}`)
      safePath = safePath.split('/').map(segment => {
        if (segment.includes(' ')) {
            return `"${segment}"`;
        }
        return segment;
      }).join('/');
      const data = await this.execute("get", [`"${this.basePath}/${remoteFilePath}"`,`"${localPath}"`]);
      return {data,localPath};
    } catch (error) {
      console.log(error)
      throw new Error(`Failed to download file: ${error.message}`);
    }
  }

  async closeFileLoader(req, res, body): Promise<any> {
    try {
      body.loading_close_time = new Date();
      await this.pdfTimerService.updatePdfEditorDetails(req, res, body.id, body)
    } catch (e) {
      throw new Error(`Failed to close file loader: ${e.message}`);
    }
  }

}
