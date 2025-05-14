import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  ManyToMany,
  JoinTable,
} from "typeorm";
import { Account } from "./account.entity";
import { FolderPropertiesTable } from "./folder-properties.entity";
import { FolderStructure } from "./folder-structure.entity";
import { Permission } from "./permission.entity";
import { LossType } from "./loss-type.entity";
import { Division } from "./division.entity";
// Enum for Entity Type
export enum EntityType {
  DOCUMENT = "document",
  FOLDER = "folder",
}

@Entity("tbl_entity")
export class EntitySettingsTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ nullable: false })
  name: string;

  @Column({nullable:true})
  structure_path: string;

  @Column({nullable:false,type:'text'})
  description: string;

  @Column({
    type: "enum",
    enum: EntityType,
  })
  entity_type: EntityType;

  @OneToMany(() => FolderPropertiesTable, (folder_properties) => folder_properties.entity_setting)
  folder_properties: FolderPropertiesTable[];

  @ManyToOne(() => FolderStructure, (structure) => structure.entity_settings)
  @JoinColumn()
  structure: FolderStructure;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  created_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @OneToMany(() => Permission, (permission) => permission.entity_setting,{nullable:true})
  permissions: Permission[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: "timestamp", nullable: true })
  deleted_at?: Date;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @ManyToOne(() => LossType, { nullable: true })
  @JoinColumn()
  loss_type: LossType;

  @ManyToOne(() => Division, { nullable: true })
  @JoinColumn()
  division: Division;

  @Column({ nullable: true })
  document_title: string;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.name !== undefined) this.name = obj.name;
    if (obj.structure_path !== undefined) this.structure_path = obj.structure_path;
    if (obj.description !== undefined) this.description = obj.description;
    if (obj.permissions !== undefined) this.permissions = obj.permissions;
    if (obj.entity_type !== undefined) this.entity_type = obj.entity_type;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.folder_properties !== undefined) this.folder_properties = obj.folder_properties;
    if (obj.structure !== undefined) this.structure = obj.structure;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.loss_type !== undefined) this.loss_type = obj.loss_type;
    if (obj.division !== undefined) this.division = obj.division;
    if (obj.document_title !== undefined) this.document_title = obj.document_title;

    return this;
  }
}