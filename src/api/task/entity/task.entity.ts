import { AccountEntity } from "src/api/account/entity/account.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_task')
export class TaskEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'task_name' })
  taskName: string;

  @Column({ name: 'description', nullable: true })
  description: string;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
