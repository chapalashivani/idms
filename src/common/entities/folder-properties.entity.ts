import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { EntitySettingsTable } from "./entity-settings.entity";


  // Enum for Field Type
  export enum FieldType {
    TEXT_BOX = 'Text Box',
    DATE_TIME = 'Date & Time',
    TEXT_AREA = 'Text Area'
  }

@Entity("tbl_folder_properties")
export class FolderPropertiesTable {
    @PrimaryGeneratedColumn("uuid")
    id: string;
    
    @Column({ type: 'varchar' })
    field_name: string;
  
    @Column({
      type: 'enum',
      enum: FieldType,
      default: FieldType.TEXT_BOX,
    })
    field_type: FieldType;
  
    @Column({ type: 'varchar' })
    placeholder: string;
  
    @Column({ type: 'boolean', default: false })
    is_mandatory: boolean;
  
    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;
    
    @ManyToOne(() => EntitySettingsTable,(entity_setting) => entity_setting.folder_properties)
    entity_settings: EntitySettingsTable[];
}