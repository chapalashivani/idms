import { AccountEntity } from 'src/api/account/entity/account.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';

@Entity('tbl_department')
export class DepartmentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  department_name: string;

  @Column()
  code: string;

  @Column()
  department_description: string

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
  
  @ManyToMany(() => AccountEntity, (account) => account.departments)
  @JoinTable()
  accounts: AccountEntity[];

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.department_name !== undefined) this.department_name = obj.department_name;
    if (obj.code !== undefined) this.code = obj.code;
    if (obj.department_description !== undefined) this.department_description = obj.department_description;
    if (obj.createdBy !== undefined) this.createdBy = obj.createdBy;
    if (obj.updatedBy !== undefined) this.updatedBy = obj.updatedBy;
    // if (obj.userDepartments !== undefined) this.userDepartments = obj.userDepartments;

    return this;
  }
}