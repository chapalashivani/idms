// file.entity.ts:
import { FileAuditEntity } from "src/api/audit/entity/audit.entity";
import { FolderAccessEntity } from "src/api/file_access/entity/file_access.entity";
import { FolderInfoEntity } from "src/api/folder/entity/folder.entity";
import { MetaEntity } from "src/api/meta_data/entity/meta_data.entity";
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  BeforeInsert,
  Index,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { v4 as uuidv4 } from "uuid";

// @Entity('tbl_file_info')
// export class FileInfoEntity {

//     @PrimaryGeneratedColumn('uuid')
//     fileId: string;

//     @Column({ type: 'varchar', length: 255})
//     fileName: string;

//     @Column({ type: 'varchar', length: 255 })
//     docType: string;

//     @Column({ type: 'int' })
//     fileSize: number;

//     @Column({ nullable: false, default: 'noclaim' })
//     claimNumber: string;

//     @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
//     dateCreated: Date;

//     @Column({ type: 'datetime', default: () => 'CURRENT_TIMESTAMP' })
//     dateModified: Date;

//     @ManyToOne(() => FolderInfoEntity, folder => folder.files, { onDelete: 'CASCADE' })
//     @JoinColumn({ name: 'parentId' })
//     parentFolder: FolderInfoEntity;

// }

@Entity("tbl_temp_file")
export class TempFileEntity {
  @PrimaryGeneratedColumn() // Auto-increment primary key
  id: number;

  @Column({ unique: true }) // Unique but not auto-increment
  temp_id: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_name: string;

  @Column({ type: "varchar", length: 1000, nullable: true })
  file_path: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_type: string;

  @Column({ type: "int", default: 0 })
  file_size: number;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_process_status: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_version: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_status: string;

  @CreateDateColumn()
  created_date: Date;

  @UpdateDateColumn()
  modified_date: Date;
}

@Entity("tbl_file_information")
export class FileInfoEntity {
  @PrimaryGeneratedColumn("increment")
  temp_id: number; // Primary key with auto-increment

  @Column({ type: "uuid", unique: true, default: null })
  file_id: number; // UUID but not a primary key

  @Column({ type: "varchar", length: 250, nullable: true })
  file_name: string;

  @Column({ type: "varchar", length: 1000, nullable: true })
  file_path: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_type: string;

  @Column({ type: "int", default: 0 })
  file_size: number;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_process_status: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_version: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_status: string;

  @CreateDateColumn()
  created_date: Date;

  @UpdateDateColumn()
  modified_date: Date;

  @Column({ type: "varchar", length: 50, nullable: true })
  scanned_by: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  file_description: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  time_stamp: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  doc_type: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  claim_number: string;

  @Column({ nullable: true })
  sub_claim_number: string;

  @ManyToOne(() => FolderInfoEntity, (folder) => folder.files, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "parentId" })
  parent_folder: FolderInfoEntity;

  @ManyToOne(() => FolderAccessEntity, (folderAccess) => folderAccess.file, {
    onDelete: "CASCADE",
  })
  folderAccesses: FolderAccessEntity;

  @ManyToOne(() => FileAuditEntity, (fileAudit) => fileAudit.file, {
    onDelete: "CASCADE",
  })
  audits: FileAuditEntity;

  @OneToMany(() => MetaEntity, (meta) => meta.file_id)
  metas: MetaEntity[];
}

// @Entity("tbl_file_information")
// export class FileInfoEntity {
//   // @PrimaryGeneratedColumn('increment')
//   // temp_id: number;

//   // @Column({ type: 'varchar', length: 50})
//   // file_id: string;

//   @Column({ type: "varchar", length: 50, default: null })
//   file_name: string;

//   @Column({ type: "varchar", length: 1000, default: null })
//   file_path: string;

//   @Column({ type: "varchar", length: 50, default: null })
//   file_type: string;

//   @Column({ type: "int", default: 0 })
//   file_size: number;

//   @Column({ type: "varchar", length: 50, default: null })
//   file_process_status: string;

//   @Column({ type: "varchar", length: 50, default: null })
//   file_version: string;

//   @Column({ type: "varchar", length: 50, default: null })
//   file_status: string;

//   @CreateDateColumn()
//   created_date: Date;

//   @UpdateDateColumn()
//   modified_date: Date;

//   @Column({ type: "varchar", length: 50, default: null })
//   scanned_by: string;

//   @Column({ type: "varchar", length: 50, default: null })
//   file_description: string;

//   @Column({ type: "varchar", length: 50, default: null })
//   time_stamp: string;

//   @Column({ type: "varchar", length: 50, default: null })
//   doc_type: string;

//   @Column({ type: "varchar", length: 50, default: null })
//   claim_number: string;

//   @ManyToOne(() => FolderInfoEntity, (folder) => folder.files, {
//     onDelete: "CASCADE",
//   })
//   @JoinColumn({ name: "parentId" })
//   parent_folder: FolderInfoEntity;

//   @ManyToOne(() => FolderAccessEntity, (folderAccess) => folderAccess.file, {
//     onDelete: "CASCADE",
//   })
//   folderAccesses: FolderAccessEntity;

//   @ManyToOne(() => FileAuditEntity, (fileAudit) => fileAudit.file, {
//     onDelete: "CASCADE",
//   })
//   audits: FileAuditEntity;

//   @OneToMany(() => MetaEntity, (meta) => meta.file_id) // One-to-many relationship with MetaEntity
//   metas: MetaEntity[];

//   // @BeforeInsert()
//   // generateUUID() {
//   //     if (!this.file_id) {
//   //         this.file_id = uuidv4(); // Generate UUID manually
//   //     }
//   // }
// }

@Entity("tbl_file_notes")
export class FileNotesEntity {
  @PrimaryGeneratedColumn("uuid")
  noteId: string;

  @Column({ type: "varchar", length: 255 })
  title: string;

  @Column({ type: "text" })
  description: string;

  @Column({ type: "varchar", length: 255 })
  updatedBy: string;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @ManyToOne(() => FileInfoEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "parent_id", referencedColumnName: "file_id" })
  parentFile: FileInfoEntity;
}
