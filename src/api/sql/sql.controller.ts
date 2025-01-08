import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SqlService } from './sql.service';

@Controller('sql')
export class SqlController {
  constructor(private readonly sqlService: SqlService) {}

  @Post('query')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSqlFile(@UploadedFile() file: any): Promise<string> {
    const content = file.buffer.toString('utf-8');
    await this.sqlService.executeSqlScript(content);
    return 'SQL file uploaded and executed successfully.';
  }
}