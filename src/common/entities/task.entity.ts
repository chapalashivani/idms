import { Account } from "src/common/entities/account.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_task')
export class Task {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ name: 'task_name' })
  taskName: string;

  @Column({ name: 'description', nullable: true })
  description: string;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updatedBy: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
