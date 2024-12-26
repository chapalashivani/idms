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
} from "typeorm";
import { Account } from "./account.entity";
// import { StructureEntity } from "./structure.entity";
import { FolderPropertiesTable } from "./folder-properties.entity";

// Enum for Entity Type
export enum EntityType {
  DOCUMENT = "Document",
  FOLDER = "Folder",
}

@Entity("tbl_entity")
export class EntitySettingsTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({
    type: "enum",
    enum: EntityType,
  })
  entity_type: EntityType;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  created_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: "timestamp", nullable: true })
  deleted_at?: Date;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @OneToMany(() => FolderPropertiesTable,(folder_properties) => folder_properties.entity_settings)
  folder_properties: FolderPropertiesTable[];

  // @ManyToOne(() => StructureEntity, (structure) => structure.entitySettings)
  // @JoinColumn()
  // structure: StructureEntity;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.entity_type !== undefined) this.entity_type = obj.entity_type;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.folder_properties !== undefined) this.folder_properties = obj.folder_properties;
    // if (obj.structure !== undefined) this.structure = obj.structure;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;

    return this;
  }
}