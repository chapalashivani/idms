import { integer } from "@elastic/elasticsearch/lib/api/types";
import { AccountEntity } from "src/api/account/entity/account.entity";
import { FileInfoEntity } from "src/api/file/entity/file.entity";
// import { MetaEntity } from 'src/meta_data/entity/meta_data.entity';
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

@Entity("tbl_structure_info")
@Unique(["version"])
export class FolderStructureInfoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  rootFolderName:string;

  @Column()
  department:string

  @Column("json")
  folderTreeData: string;

  @Column({ nullable: true })
  version: string;

  @Column({ default: "inactive" })
  status: "active" | "inactive";

  @CreateDateColumn()
  dateCreated: Date;

  @UpdateDateColumn()
  dateModified: Date;

  @ManyToOne(() => AccountEntity, { onDelete: "SET NULL" })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: "SET NULL" })
  updatedBy: AccountEntity;
}

@Entity("tbl_ATIC_MasterFolder")
export class MasterFolderEntity {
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

  @ManyToOne(() => AccountEntity, { onDelete: "SET NULL" })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: "SET NULL" })
  updatedBy: AccountEntity;
}

@Entity("tbl_folder_info")
@Unique(["folderId"])
export class FolderInfoEntity {
  @PrimaryGeneratedColumn("uuid")
  folderId: string;

  @Column()
  folderName: string;

  @Column({ nullable: true })
  parentId: string | null;

  @Column({ default: "normal" })
  folderType: string;

  @Column({ nullable: false, default: "temp" })
  claimNumber: string;

  @Column({ nullable: true })
  subClaimNumber: string;

  @CreateDateColumn()
  dateCreated: Date;

  @UpdateDateColumn()
  dateModified: Date;

  @OneToMany(() => FileInfoEntity, (file) => file.parent_folder, {
    cascade: true,
  })
  files: FileInfoEntity[];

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

@Entity("tbl_folder_notes")
export class FolderNotesEntity {
  @PrimaryGeneratedColumn("uuid")
  noteId: string;

  @Column({ type: "varchar", length: 255 })
  title: string;

  @Column({ type: "text" })
  description: string;

  @Column({
    name: "updated_at",
    type: "datetime",
    default: () => "CURRENT_TIMESTAMP",
  })
  updatedBy: string;

  @Column({ type: "datetime", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @ManyToOne(() => FolderInfoEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "parentId", referencedColumnName: "folderId" })
  parentFolder: FolderInfoEntity;

  @CreateDateColumn()
  createdAt: Date;
}

@Entity("tbl_facesheet_information")
export class FolderFaceSheetEntity {
  @PrimaryColumn({ type: "int" })
  id: number;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  processed_date: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  processed_time: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  processed_by: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claim_reported_date: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  incident_date: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  incident_time: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  incident_number: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claim_number: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  x_claim_number: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  coverage_confirmation: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  policy_number: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  policy_period_from: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  policy_period_to: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  line: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  sub: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  policy_type: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  broker: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  insured_name: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  driver_name: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  vehicle_year: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  vehicle_make: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  vehicle_model: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  vehicle_vin: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  vehicle_plate: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  liability_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  csl_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  pip_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  pip_ded_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  apip_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  comprehensive_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  collision_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  um_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  sum_coverage: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_number_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_loss_type_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_report_date_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_reserve_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_claimant_type_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_number_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_loss_type_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_report_date_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_reserve_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_claimant_type_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_number_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_loss_type_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_report_date_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_reserve_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_claimant_type_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_number_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_loss_type_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_report_date_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_reserve_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_claimant_type_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_number_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_loss_type_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_report_date_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_reserve_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  subclaim_claimant_type_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_number_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_name_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_address_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_city_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_state_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_zipcode_1: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_number_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_name_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_address_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_city_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_state_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_zipcode_2: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_number_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_name_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_address_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_city_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_state_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_zipcode_3: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  l: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_number_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_name_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_address_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_city_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_state_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_zipcode_4: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_number_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_name_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_address_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_city_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_state_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  claimant_zipcode_5: string;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  temp_id: string;

  @CreateDateColumn()
  created_date: Date;

  @UpdateDateColumn()
  modified_date: Date;

  @Column({ type: "varchar", length: 50, nullable: true, default: null })
  time_stamp: string;
}
