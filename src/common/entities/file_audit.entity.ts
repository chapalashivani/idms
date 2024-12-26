// import { AccountEntity } from "src/api/account/entity/account.entity";
// import { FileInfoEntity } from "src/api/file/entity/file.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_file_audit')
export class FileAuditEntity {
  @PrimaryGeneratedColumn()
  id: number;

  // @ManyToOne(() => AccountEntity, (account) => account.fileAudits, { onDelete: 'SET NULL' })
  // account: AccountEntity;

  @Column()
  objectType: string;

  @Column()
  object: string;

  @Column()
  action: string;

  @CreateDateColumn()
  created_at: Date;  

  @UpdateDateColumn()
  updated_at: Date;

  // @ManyToOne(() => FileInfoEntity, (file) => file.audits, { onDelete: 'SET NULL' })
  // file: FileInfoEntity;
}