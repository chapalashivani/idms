import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { FileInfo } from './file.entity';
import { FolderInfo } from 'src/common/entities/folder.entity';
import { Account } from 'src/common/entities/account.entity';

@Entity('tbl_file_notes')
export class FileNotes {
  @PrimaryGeneratedColumn('uuid')
  noteId: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updatedBy: Account;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => FileInfo, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parentId', referencedColumnName: 'file_id' })
  parentFile: FileInfo;
}
