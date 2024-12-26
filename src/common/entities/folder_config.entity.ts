import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("tbl_folder_config")
export class FolderConfig {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  folder_type: string;

  @Column()
  file_type: string;
}
