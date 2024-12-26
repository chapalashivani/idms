import { Account } from 'src/common/entities/account.entity';
import { FileInfo } from 'src/common/entities/file.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tbl_folder_access')
export class FolderAccess {
  @PrimaryGeneratedColumn("uuid")
  id: string;
  
  // @ManyToOne(() => Account, (account) => account.folderAccesses, {
  //   onDelete: 'CASCADE',
  // })
  // account: Account;

  @Column('simple-array')
  permission: string[];

  // @ManyToOne(() => FileInfo, (file) => file.folderAccesses, {
  //   onDelete: 'CASCADE',
  // })
  // file: FileInfo;

  @Column()
  type: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
