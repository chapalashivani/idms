import { AccountEntity } from 'src/api/account/entity/account.entity';
import { FileInfoEntity } from 'src/api/file/entity/file.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tbl_folder_access')
export class FolderAccessEntity {
  @PrimaryGeneratedColumn()
  id: number;
  @ManyToOne(() => AccountEntity, (account) => account.folderAccesses, {
    onDelete: 'CASCADE',
  })
  account: AccountEntity;

  @Column('simple-array')
  permission: string[];

  @ManyToOne(() => FileInfoEntity, (file) => file.folderAccesses, {
    onDelete: 'CASCADE',
  })
  file: FileInfoEntity;

  @Column()
  type: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
