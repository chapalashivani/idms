import { Account } from 'src/common/entities/account.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';

@Entity('tbl_department')
export class Department {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  department_name: string;

  @Column({nullable:true})
  code: string;

  @Column()
  department_description: string

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: 'timestamp', nullable: true })
  deleted_at: Date;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ type: 'boolean', default: false  })
  is_deleted: boolean;
  
  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.department_name !== undefined) this.department_name = obj.department_name;
    if (obj.code !== undefined) this.code = obj.code;
    if (obj.department_description !== undefined) this.department_description = obj.department_description;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    return this;
  }
}