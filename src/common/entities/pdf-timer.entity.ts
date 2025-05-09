import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from "typeorm";
import { Folder } from "./folder.entity";
import { Account } from "./account.entity";

@Entity("tbl_pdf_timer")
export class PdfTimer {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "timestamp", nullable: false })
  start_time: Date;

  @Column({ type: "timestamp", nullable: true })
  document_open_time: Date;

  @Column({ type: "timestamp", nullable: true })
  protocal_hit_time: Date;

  @Column({ type: "timestamp", nullable: true })
  render_time: Date;

  @Column({ type: "timestamp", nullable: true })
  loading_close_time: Date;

  @Column({ nullable: true })
  overall_duration: string;

  @ManyToOne(() => Folder, {
    onDelete: "SET NULL",
  })
  folder: Folder;

  @Column({ type: "varchar", nullable: false })
  folder_name: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  updated_by: Account;

	@CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.start_time !== undefined) this.start_time = obj.start_time;
    if (obj.document_open_time !== undefined)
      this.document_open_time = obj.document_open_time;
    if (obj.protocal_hit_time !== undefined)
      this.protocal_hit_time = obj.protocal_hit_time;
    if (obj.render_time !== undefined) this.render_time = obj.render_time;
    if (obj.loading_close_time !== undefined)
      this.loading_close_time = obj.loading_close_time;
    if (obj.folder !== undefined) this.folder = obj.folder;
    if (obj.folder_name !== undefined) this.folder_name = obj.folder_name;
    if (obj.overall_duration !== undefined) this.overall_duration = obj.overall_duration;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    return this;
  }
}
