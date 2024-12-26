import { audit } from 'rxjs';
import { Account } from 'src/common/entities/account.entity';
import { FileInfo } from 'src/common/entities/file.entity';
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
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  action: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => Account, (account) => account.auditLogs)
  account: Account;
}

@Entity('tbl_login_audit')
export class LoginAudit {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => Account, (account) => account.loginAudits)
  account: Account;
}

@Entity('tbl_file_audit')
export class FileAudit {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Account, (account) => account.fileAudits, { onDelete: 'SET NULL' })
  account: Account;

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

  @ManyToOne(() => FileInfo, (file) => file.audits, { onDelete: 'SET NULL' })
  file: FileInfo;
}

@Entity('tbl_mail_audit')
export class MailAudit {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Account, (account) => account.mailAudits, { onDelete: 'SET NULL' })
  account: Account;

  @Column()
  action: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}

