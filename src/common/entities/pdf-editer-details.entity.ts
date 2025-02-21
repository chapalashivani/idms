import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("pdf_editor_details")
export class PdfEditorDetails {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", length: 255 })
  filename: string;

  @Column({ type: "longtext" })
  folder_path: string;

  @Column({ type: "varchar", length: 255 })
  function_name: string;

  @Column({ type: "text" })
  coordinates: string;

  @Column({ type: "boolean", default: false })
  status: boolean;

  @Column({ type: "text", nullable: true })
  text_data: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  time_stamp: Date;
}
