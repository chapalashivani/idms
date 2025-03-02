import { Injectable, NotFoundException, StreamableFile } from '@nestjs/common';
// import * as SMB2 from 'smb2';
// import * as SMB3 from 'n8n-nodes-smb2';
// const SMB = require('samba-client');
import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import { exec, spawn } from 'child_process';
import { FolderDbService } from 'src/common/db-services/folder.db-service';
// import { Readable } from 'stream';
@Injectable()
export class SambaService {
  private smbClient;
  private readonly basePath: string;
  constructor(
    private readonly configService: ConfigService,
    private readonly folderDbService: FolderDbService,
  ) {
    this.basePath = this.configService.get<string>("FOLDERS_BASE_PATH");
  }

  async execute(command: string, args: string[], workingDir?: string): Promise<string> {
    const samba = await this.configService.get("samba");
    const cmd = `smbclient //${samba?.host}/secure-share -U ${samba?.username}%${samba?.password} -c '${command} ${args.join(" ")}'`
  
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

  async downloadFile(remoteFilePath: string, localFilePath: string): Promise<void> {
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
    } catch (error) {
      console.log(error)
      throw new Error(`Failed to download file: ${error.message}`);
    }
  }

  //   async readFile(filePath) {
//     return new Promise((resolve, reject) => {
//         const smbCommand = `smbclient //172.20.1.21/secure-share -U idms_nfs_user%AUrxRlJzLF -c "get 'idms/1088230-Sam/File-1088230-Sam/Claimant-Guna/No-fault/"Statement of Loss"/"Service Provider-vimal"/02-19-2025_16-37-56-28-Attachment.pdf' /dev/stdout"`;
        
//         exec(smbCommand, { encoding: "buffer", maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
//             if (error) {
//                 reject(`SMB Error: ${error}`);
//             } else {
//                 resolve(stdout); // The file buffer
//             }
//         });
//     });
// }

  // async readFile(filePath) {
  //     return new Promise((resolve, reject) => {
  //       filePath = filePath.split('/').map(segment => {
  //         if (segment.includes(' ')) {
  //             return `"${segment}"`;
  //         }
  //         return segment;
  //       }).join('/');
  //         const command = `curl --user idms_nfs_user:AUrxRlJzLF smb://172.20.1.21/secure-share/${filePath} --output -`;
  
  //         exec(command, { encoding: "buffer" }, (error, stdout, stderr) => {
  //             if (error) {
  //                 reject(`Error: ${stderr}`);
  //             } else {
  //                 resolve(stdout); // stdout contains the file buffer
  //             }
  //         });
  //     });
  // }

  // async readFile(folder_path): Promise<any> {
  //   try {
  //     // const id = req?.params.id;
  //     // const findFolder = await this.folderDbService.findOne({
  //     //   where: { id: req?.params.id, is_active: true, is_deleted: false },
  //     // });
  //     folder_path = folder_path.split('/').map(segment => {
  //       if (segment.includes(' ')) {
  //           return `"${segment}"`;
  //       }
  //       return segment;
  //     }).join('/');
  //     // const fileStream = await this.execute("open", [`${this.basePath}/${folder_path}`]);
  //     // let data = await this.smbClient.getFile(`"${this.basePath}/${findFolder.folder_path}"`)
  //     // // await this.execute("get",[`"${this.basePath}/${body?.file_path}"`]);
  //     // console.log(fileStream)
  //     // return fileStream;
  //     // return res.download(data);
  //     // return new Promise((resolve, reject) => {
  //     //   // Run smbclient command to fetch the file
  //     //   const smbProcess =spawn('smbclient', [
  //     //     '//172.20.1.21/secure-share',         // NFS/SMB server path
  //     //     '-U', 'idms_nfs_user%AUrxRlJzLF',    // Username and password
  //     //     '-c', `get "${this.basePath}/${folder_path}"`,   // Fetch file as a stream
  //     //   ]);
  
  //     //   let fileBuffer = Buffer.alloc(0);
  
  //     //   smbProcess.stdout.on('data', (data) => {
  //     //     fileBuffer = Buffer.concat([fileBuffer, data]);
  //     //   });
  
  //     //   smbProcess.stderr.on('data', (data) => {
  //     //     console.error(`Error: ${data.toString()}`);
  //     //   });
  
  //     //   smbProcess.on('close', (code) => {
  //     //     if (code === 0) {
  //     //       const stream = new Readable();
  //     //       stream.push(fileBuffer);
  //     //       stream.push(null);
  //     //       resolve(new StreamableFile(stream));
  //     //     } else {
  //     //       reject(new NotFoundException('File not found or could not be accessed.'));
  //     //     }
  //     //   });
  //     // });
  //   } catch (error) {
  //     throw new Error(`Failed to create directory: ${error.message}`);
  //   }
  // }
   
    // return new Promise((resolve, reject) => {
    //   const command = `echo 'get "${filePath}"' | smbclient '172.20.1.21' 'AUrxRlJzLF' -U 'idms_nfs_user' -c "-"`;

    //   exec(command, { encoding: 'buffer'},(error, stdout, stderr) => {
    //     if (error) {
    //       reject(`Error: ${stderr || error.message}`);
    //     } else {
    //       resolve(stdout);
    //     }
    //   });
    // });
  // }

  // async readFile(filePath: string): Promise<Buffer> {
  //   return new Promise((resolve, reject) => {
  //     const decodedPath = decodeURIComponent(filePath); // Handle URL-encoded path
  //     const smbFullPath = `idms/${decodedPath}`.replace(/\\/g, '/'); // Ensure correct format

  //     console.log('Reading file from SMB:', smbFullPath);

  //     // Spawn `smbclient` to fetch file content
  //     const smbProcess = spawn('smbclient', [
  //       '172.20.1.21',
  //       'AUrxRlJzLF',
  //       '-U',
  //       'idms_nfs_user',
  //       '-c',
  //       `get "${smbFullPath}" -`
  //     ]);

  //     let dataBuffer: Buffer[] = [];

  //     smbProcess.stdout.on('data', (chunk) => {
  //       // console.log(chunk,"chunk")
  //       dataBuffer.push(chunk); // Collect data chunks
  //       // resolve(Buffer.concat(dataBuffer));
  //     });

  //     smbProcess.stderr.on('data', (error) => {
  //       console.error('SMB Error:', error.toString());
  //       reject(new Error(error.toString()));
  //     });

  //     smbProcess.on('close', (code) => {
  //       if (code !== 0) {
  //         reject(new Error(`smbclient exited with code ${code}`));
  //       } else {
  //         resolve(Buffer.concat(dataBuffer)); // Return the full file as a Buffer
  //       }
  //     });
  //   });
  // }

  // async readFile(filePath: string): Promise<Buffer> {
  //   return new Promise((resolve, reject) => {
  //     // const decodedPath = decodeURIComponent(filePath); // Handle URL-encoded path
  //     // const smbFullPath = `idms/${decodedPath}`.replace(/\\/g, '/'); // Ensure correct format
  //     // filePath = filePath.split('/').map(segment => {
  //     //   if (segment.includes(' ')) {
  //     //       return `"${segment}"`;
  //     //   }
  //     //   return segment;
  //     // }).join('/');
  //     // const command = `smbclient "//172.20.1.21/secure-share" -U "idms_nfs_user%AUrxRlJzLF" -c "get '${filePath}'"`;
  //     // const cmd = `smbclient //172.20.1.21/secure-share -U idms_nfs_user%AUrxRlJzLF -c "get '${this.basePath}/${filePath}'"`
  //     const cmd =`smbclient //172.20.1.21/secure-share -U idms_nfs_user%AUrxRlJzLF -c 'get \"idms/1088230-Sam/File-1088230-Sam/Claimant-Guna/No-fault/Statement of Loss/Service Provider-vimal/02-19-2025_16-37-56-28-Attachment.pdf\"'`
  //     //  `smbclient //172.20.1.21/secure-share -U idms_nfs_user%AUrxRlJzLF -c 'get "idms/1088230-Sam/File-1088230-Sam/Claimant-Guna/No-fault/"Statement of Loss"/"Service Provider-vimal"/02-19-2025_16-37-56-28-Attachment.pdf"'`


  //     exec(cmd, { encoding: 'buffer'}, (error, stdout) => {
  //       if (error) {
  //         reject(`Failed to fetch file: ${error}`);
  //       } else {
  //         resolve(stdout as Buffer);
  //       }
  //     });
  //   });
  // }

  // // Check if a file exists
  // async fileExists(path: string): Promise<boolean> {
  //   try {
  //     const stats = await this.smbClient.stat(path);
  //     return stats.isFile();
  //   } catch (error) {
  //     return false;
  //   }
  // }

 

  // // Upload a file
  // async uploadFile(localPath: string, remotePath: string): Promise<void> {
  //   try {
  //     await this.smbClient.sendFile(localPath, `"${this.basePath}/${remotePath}"`);
  //   } catch (error) {
  //     throw new Error(`Failed to upload file: ${error.message}`);
  //   }
  // }

  // async writeFile(remotePath: string,filename:string,buffer): Promise<void> {
  //   try {
  //     let localPath = path.join(__dirname,`../../../uploads/${filename}`)
  //     // remotePath = remotePath.replace(/ /g,`\040`);
  //     remotePath = remotePath.split('/').map(segment => {
  //       if (segment.includes(' ')) {
  //           return `"${segment}"`;
  //       }
  //       return segment;
  //     }).join('/');
  //     // remotePath = encodeURIComponent(remotePath.trim())
  //     await fs.writeFileSync(localPath,buffer);
  //     // await this.uploadFile(localPath,`${remotePath}/${filename}`);
  //     const data = await this.execute("put", [`'${localPath}'`, `"'${this.basePath}/${remotePath}'"`])
  //     console.log(data,"data")
  //     await fs.unlinkSync(localPath);
  //   } catch (error) {
  //     throw new Error(`Failed to upload file: ${error.message}`);
  //   }
  // }

  // async writeFile(buffer: Buffer, remotePath: string) {
  //   // Step 1: Write buffer to a temporary file
  //   const tempFilePath = '/tmp/upload-file.tmp';
  //   fs.writeFileSync(tempFilePath, buffer);
  
  //   // Step 2: Upload to Samba using smbclient
  //   const command = `smbclient //172.20.1.01/secure-share -U idms_nfs_user%test -c "put ${tempFilePath} '${remotePath}'"`;
  
  //   exec(command, (error, stdout, stderr) => {
  //     if (error) {
  //       console.error(`Error writing file: ${error.message}`);
  //       return;
  //     }
  //     if (stderr) {
  //       console.error(`stderr: ${stderr}`);
  //       return;
  //     }
  //     console.log(`File written successfully: ${stdout}`);
  
  //     // Step 3: Cleanup temp file
  //     fs.unlinkSync(tempFilePath);
  //   });
  // }

  // async renameFile(oldPath: string, newPath: string) {
  //   oldPath = oldPath.split('/').map(segment => {
  //     if (segment.includes(' ')) {
  //         return `"${segment}"`;
  //     }
  //     return segment;
  //   }).join('/');

  //   newPath = newPath.split('/').map(segment => {
  //     if (segment.includes(' ')) {
  //         return `"${segment}"`;
  //     }
  //     return segment;
  //   }).join('/');
  //   const command = `smbclient //172.20.1.21/secure-share -U idms_nfs_user%AUrxRlJzLF -c 'rename ${this.basePath}/${oldPath} ${this.basePath}/${newPath}'`;
  //   exec(command, (error, stdout, stderr) => {
      
  //     if (error) {
  //       console.error(`Error renaming file: ${error.message}`);
  //       return;
  //     }
  //     if (stderr) {
  //       console.error(`stderr: ${stderr}`);
  //       return;
  //     }
  //     console.log(`File renamed successfully: ${stdout}`);
  //   });
  // }
}
