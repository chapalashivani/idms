import { integer } from "@elastic/elasticsearch/lib/api/types";
import { Account } from "src/common/entities/account.entity";
// import { FileInfo } from "src/common/entities/file.entity";
// import { Meta } from 'src/meta_data/entity/meta_data.entity';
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
} from "typeorm";

@Entity("tbl_ATIC_MasterFolder")
export class MasterFolder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  folderName: string;

  @Column({ nullable: true })
  parentFolderId: number | null;

  @Column()
  folderPath: string;

  @Column()
  folderLevel: number;

  @Column()
  claimNumber: string;

  @Column({ nullable: true })
  subClaimNumber: string;

  @CreateDateColumn()
  dateCreated: Date;

  @UpdateDateColumn()
  dateModified: Date;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  createdBy: Account;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  updatedBy: Account;
}

@Entity("tbl_folder_info")
@Unique(["folderId"])
export class FolderInfo {
  @PrimaryGeneratedColumn("uuid")
  folderId: string;

  @Column()
  folderName: string;

  @Column({ nullable: true })
  parentId: string | null;

  @Column({ default: "normal" })
  folderType: string;

  @Column({ nullable: true, default: "temp" })
  claimNumber: string;

  @Column({ nullable: true })
  subClaimNumber: string;

  @CreateDateColumn()
  dateCreated: Date;

  @UpdateDateColumn()
  dateModified: Date;

  // @OneToMany(() => FileInfo, (file) => file.parent_folder, {
  //   cascade: true,
  // })
  // files: FileInfo[];

  @Column({ nullable: true })
  folderPath: string;

  @Column({ name: "doc_date", nullable: true })
  docDate: Date;

  @Column({ name: "doc_discription", nullable: true })
  docDescription: string;

  @Column({ name: "envlop_id", nullable: true })
  envlopId: string;

  @Column({ name: "ref_num", nullable: true })
  refNum: string;

  @Column({ name: "conversion_id", nullable: true })
  conversionId: number;

  @Column({ name: "br_number", nullable: true })
  brNumber: string;
}
