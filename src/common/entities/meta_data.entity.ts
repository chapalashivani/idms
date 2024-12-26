import { Account } from "src/common/entities/account.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_meta')
export class Meta {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  type: string;

  @Column()
  file_id: number;

  @Column()
  key: string;

  @Column()
  value: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updatedBy: Account;
}