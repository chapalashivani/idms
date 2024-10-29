import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { FileInfoEntity } from './file.entity';
import { FolderInfoEntity } from 'src/api/folder/entity/folder.entity';
import { AccountEntity } from 'src/api/account/entity/account.entity';

@Entity('tbl_file_notes')
export class FileNotesEntity {
  @PrimaryGeneratedColumn('uuid')
  noteId: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => FileInfoEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parentId', referencedColumnName: 'file_id' })
  parentFile: FileInfoEntity;
}
