import { Injectable } from '@nestjs/common';
import { Connection } from 'typeorm';

@Injectable()
export class SqlService {
  constructor(private readonly connection: Connection) {}

  async executeSqlScript(sqlContent: string): Promise<void> {
    try {
      const queries = sqlContent.split(';').filter(query => query.trim());
      for (const query of queries) {
        await this.connection.query(query);
      }
    } catch (error) {
      throw new Error(`Failed to execute SQL script: ${error.message}`);
    }
  }

  async getData(table_name:string): Promise<void> {
    try {
      return await this.connection.query(`SELECT * FROM ${table_name}`);
    } catch (error) {
      throw new Error(`Failed to execute SQL script: ${error.message}`);
    }
  }
}
