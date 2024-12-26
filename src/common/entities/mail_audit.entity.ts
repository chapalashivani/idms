
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_mail_audit')
export class MailAuditEntity {
  @PrimaryGeneratedColumn()
  id: number;

  // @ManyToOne(() => AccountEntity, (account) => account.mailAudits, { onDelete: 'SET NULL' })
  // account: AccountEntity;

  @Column()
  action: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}