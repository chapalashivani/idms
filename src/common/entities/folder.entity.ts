import { Account } from "src/common/entities/account.entity";
import {
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  OneToMany,
  ManyToOne,
  JoinColumn,
  PrimaryColumn,
  TreeParent,
  TreeChildren,
  Tree,
  ManyToMany,
  JoinTable,
} from "typeorm";
import { EntitySettingsTable, EntityType } from "./entity-settings.entity";
import { FolderType } from "./folder-type.entity";
import { DefaultEntitySettingsTable } from "./default-entity-settings.entity";
import { Department } from "./department.entity";
import { MarkedPage } from "./marked-page.entity";
import { FileMarks } from "./file-marker.entity";
import { FolderStructure } from "./folder-structure.entity";
import { TaskTable } from "./task.entity";
import { Division } from "./division.entity";

@Entity("tbl_folder")
@Tree("closure-table")
export class Folder {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ nullable: false })
  folder_name: string;

  @ManyToOne(() => Division, { onDelete: "SET NULL", nullable:true })
  division: Division;

  @Column({ nullable: true })
  display_folder_name: string;

  @Column({ nullable: true })
  insured_name: string;

  @Column({ nullable: true })
  sub_claimant_name: string;

  @Column({ nullable: true })
  service_provider: string;

  @Column({type:'text'})
  folder_path: string;

  @Column({ nullable: true,type:'text' })
  annotations_document_path: string;

  @Column({
    type: "enum",
    enum: EntityType,
  })
  entity_type: EntityType;

  @ManyToOne(() => FolderType, { onDelete: "SET NULL" })
  folder_type: FolderType;

  @Column({ default:0 })
  sub_folder_count: number;

  @Column({ default:0 })
  pages_count: number;

  @Column({nullable: true})
  file_number: string;

  @Column({nullable: true})
  file_name: string;

  @Column({ nullable: true })
  sub_claim_number: string;

  @TreeChildren()
  sub_folder: Folder[];

  @TreeParent()
  parent: Folder;

  // @ManyToMany(() => Folder, (folder) => folder.id)
  // @JoinTable({
  //   name: 'tbl_linked_files',
  //   joinColumn: {
  //     name: 'folder_id',
  //     referencedColumnName: 'id',
  //   },
  //   inverseJoinColumn: {
  //     name: 'linked_folder_id',
  //     referencedColumnName: 'id',
  //   },
  // })
  // linked_files: Folder[];
  @ManyToMany(() => Folder, (folder) => folder.linked_files)
  @JoinTable({name: 'tbl_linked_files'})
  linked_files: Folder[];

  @Column({ type: 'boolean', default: false })
  is_root: boolean;

  @Column({ type: 'boolean', default: false })
  is_manual: boolean;

  @ManyToOne(() => EntitySettingsTable, { onDelete: "SET NULL" })
  entity_setting: EntitySettingsTable;

  @ManyToOne(() => Department, { onDelete: 'SET NULL' })
  department: Department;

  @ManyToOne(() => DefaultEntitySettingsTable, { onDelete: "SET NULL" })
  default_entity_setting: DefaultEntitySettingsTable;

  @Column({ type: 'json', nullable: true })
  folder_properties: any;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @Column({ type: "boolean", default: false })
  is_locked: boolean;

  @ManyToOne(()=> Account, { nullable: true })
  @JoinColumn()
  locked_by: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at: Date;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false })
  is_deleted: boolean;

  @Column({ type: 'boolean', default: false })
  is_duplicate: boolean;


  @ManyToMany(() => Folder)
  @JoinTable({ 
    name: 'tbl_duplicate_files',
  })
  duplicate_files: Folder[];

  @Column({ nullable: true })
  temp_id: string;

  @OneToMany(() => MarkedPage, (object) => object.root_folder, {
    cascade: true,
  })
  marked_page: MarkedPage[];

  @ManyToMany(() => FileMarks)
  @JoinTable({ 
    name: 'tbl_marked_files',
  })
  file_marks: FileMarks[];

  @ManyToOne(() => FolderStructure, { onDelete: "SET NULL" })
  structure: FolderStructure;

  @Column({ nullable: true,type:'text' })
  redact_document_path: string;

  @Column({nullable: true,type:'text'})
  redact_with_annotations: string;

  @Column({ type: 'boolean', default: false })
  is_annotations: boolean;

  @OneToMany(() => TaskTable, (task) => task.folder)
  task_details: TaskTable[];

  @Column({ type: 'json', nullable: true })
  reason: any;

  @Column({ type: 'boolean', default: false })
  is_freezed: boolean;

  @Column({ type: 'boolean', default: false })
  is_duplicate_file: boolean;

  @ManyToMany(() => Folder)
  @JoinTable({ 
    name: 'tbl_duplicate_folder',
  })
  duplicate_folder: Folder[];

  @ManyToOne(()=> Account, { nullable: true })
  @JoinColumn()
  released_by: Account;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.folder_name !== undefined) this.folder_name = obj.folder_name;
    if (obj.display_folder_name !== undefined) this.display_folder_name = obj.display_folder_name;
    if (obj.insured_name !== undefined) this.insured_name = obj.insured_name;
    if (obj.folder_path !== undefined) this.folder_path = obj.folder_path;
    if (obj.annotations_document_path !== undefined) this.annotations_document_path = obj.annotations_document_path;
    if (obj.entity_type !== undefined) this.entity_type = obj.entity_type;
    if (obj.is_root !== undefined) this.is_root = obj.is_root;
    if (obj.is_manual !== undefined) this.is_manual = obj.is_manual;
    if (obj.sub_folder_count !== undefined) this.sub_folder_count = obj.sub_folder_count;
    if (obj.pages_count !== undefined) this.pages_count = obj.pages_count;
    if (obj.sub_claim_number !== undefined) this.sub_claim_number = obj.sub_claim_number;
    if (obj.parent !== undefined) this.parent = obj.parent;
    if (obj.sub_folder !== undefined) this.sub_folder = obj.sub_folder;
    if (obj.entity_setting !== undefined) this.entity_setting = obj.entity_setting;
    if (obj.default_entity_setting !== undefined) this.default_entity_setting = obj.default_entity_setting;
    if (obj.department !== undefined) this.department = obj.department;
    if (obj.folder_properties !== undefined) this.folder_properties = obj.folder_properties;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.is_duplicate !== undefined) this.is_duplicate = obj.is_duplicate;
    if (obj.duplicate_files !== undefined) this.duplicate_files = obj.duplicate_files;
    if (obj.linked_files !== undefined) this.linked_files = obj.linked_files;
    if (obj.folder_type !== undefined) this.folder_type = obj.folder_type;
    if (obj.marked_page !== undefined) this.marked_page = obj.marked_page;
    if (obj.file_marks !== undefined) this.file_marks = obj.file_marks;
    if (obj.temp_id !== undefined) this.temp_id = obj.temp_id;
    if (obj.structure !== undefined) this.structure = obj.structure;
    if (obj.redact_document_path !== undefined) this.redact_document_path = obj.redact_document_path;
    if (obj.redact_with_annotations !== undefined) this.redact_with_annotations = obj.redact_with_annotations;
    if (obj.is_annotations !== undefined) this.is_annotations = obj.is_annotations;
    if (obj.task_details !== undefined) this.task_details = obj.task_details;
    if (obj.sub_claimant_name !== undefined) this.sub_claimant_name = obj.sub_claimant_name;
    if (obj.service_provider !== undefined) this.service_provider = obj.service_provider;
    if (obj.reason !== undefined) this.reason = obj.reason;
    if (obj.division !== undefined) this.division = obj.division;
    if (obj.is_freezed !== undefined) this.is_freezed = obj.is_freezed;
    if (obj.file_number !== undefined) this.file_number = obj.file_number;
    if (obj.file_name !== undefined) this.file_name = obj.file_name;
    if (obj.is_duplicate_file !== undefined) this.is_duplicate_file = obj.is_duplicate_file;
    if (obj.duplicate_folder !== undefined) this.duplicate_folder = obj.duplicate_folder;
    if (obj.released_by !== undefined) this.released_by = obj.released_by;
    if (obj.locked_by !== undefined) this.locked_by = obj.locked_by;
    if (obj.is_locked !== undefined) this.is_locked = obj.is_locked;
    return this;
  }
}

