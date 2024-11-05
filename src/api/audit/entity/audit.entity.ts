import { audit } from 'rxjs';
import { AccountEntity } from 'src/api/account/entity/account.entity';
import { FileInfoEntity } from 'src/api/file/entity/file.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';

@Entity('tbl_audit')
export class AuditLogEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  action: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => AccountEntity, (account) => account.auditLogs)
  account: AccountEntity;
}

@Entity('tbl_login_audit')
export class LoginAuditEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => AccountEntity, (account) => account.loginAudits)
  account: AccountEntity;
}

@Entity('tbl_file_audit')
export class FileAuditEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => AccountEntity, (account) => account.fileAudits, { onDelete: 'SET NULL' })
  account: AccountEntity;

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

  @ManyToOne(() => FileInfoEntity, (file) => file.audits, { onDelete: 'SET NULL' })
  file: FileInfoEntity;
}

@Entity('tbl_mail_audit')
export class MailAuditEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => AccountEntity, (account) => account.mailAudits, { onDelete: 'SET NULL' })
  account: AccountEntity;

  @Column()
  action: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

