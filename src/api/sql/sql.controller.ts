import { Controller, Get, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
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

  // @Get('export/:name')
  // async exportCsv(@Res() res: Response) {
  //   const results = this.sqlService.getData(content)
  //   const headers = Object.keys(results[0]).join(',') + '\n';
  //   const rows = results.map(row => Object.values(row).join(',')).join('\n');

  //   res.setHeader('Content-Type', 'text/csv');
  //   res.setHeader('Content-Disposition', 'attachment; filename="data.csv"');
  //   res.send(headers + rows);
  // }
}