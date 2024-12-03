import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("tbl_folder_config")
export class FolderConfigEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  folder_type: string;

  @Column()
  file_type: string;
}
