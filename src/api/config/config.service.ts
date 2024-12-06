import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ConfiggService {
  private  documentConfigurations: any;

  constructor() {
    
   this.loadData();

  }
  // Load and parse the JSON file
  async loadData(){
    const configPath = path.join(process.cwd(),'src','api', 'config', 'config.json');
    // console.log("path",configPath)
    const fileData = await fs.promises.readFile(configPath, 'utf-8'); 
    this.documentConfigurations =  JSON.parse(fileData);
  }

  getCollectionName(docName: string): string  {
  try{
    // Iterate through the document configurations and match the name
    for (const key in this.documentConfigurations) {
      if (this.documentConfigurations[key].name === docName) {
        return this.documentConfigurations[key].nosql_collection_name;
      }
    }
  }
  catch(error){
    console.log(error.message);
  }
    
  }
}
