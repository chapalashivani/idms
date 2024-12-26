import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    OneToMany,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn,
  } from 'typeorm';
  
  // Enum for Entity Type
  export enum EntityType {
    DOCUMENT = 'Document',
    FOLDER = 'Folder',
  }
  
  // Enum for Field Type
  export enum FieldType {
    CLAIM = 'Claim',
    NEW_MAIL='New Mail',
    CLAIMANT='{Claimant}',
    TEXT_BOX = 'Text Box',
    DATE_TIME = 'Date & Time',
    TEXT_AREA = 'Text Area'
  }
  
  // Entity Table: Main table for documents and folders
  @Entity('tbl_entity')
  export class EntitySettingsTable {
    @PrimaryGeneratedColumn("uuid")
    id: string;
  
    @Column({
      type: 'enum',
      enum: EntityType,
     // default: EntityType.DOCUMENT,
    })
    entity_type: EntityType;
  
    @Column({ type: 'varchar', nullable: true })
    document_name: string;
  
    @Column({ type: 'varchar', nullable: true })
    folder_name: string;
  
    @Column({ type: 'json', nullable: true })
    location: string;
  
    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;
  
    // One-to-Many relationship with InfoField
    @OneToMany(() => InfoFields, (infoField) => infoField.entity, { cascade: true })
    infoFields: InfoFields[];
  }
  
  // InfoField: Table for dynamic fields associated with an entity
  @Entity('tbl_info_fields')
  export class InfoFields {
    @PrimaryGeneratedColumn("uuid")
    id: string;
  
    @ManyToOne(() => EntitySettingsTable, (entity) => entity.infoFields, { onDelete: 'CASCADE' })
    entity: EntitySettingsTable;
  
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
  }
  