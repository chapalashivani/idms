import { AccountEntity } from 'src/api/account/entity/account.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn, OneToMany } from 'typeorm';

@Entity('tbl_department')
export class DepartmentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  department_name: string;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
  
  @OneToMany(() => UserDepartmentEntity, (userDepartment) => userDepartment.department)
  userDepartments: UserDepartmentEntity[];
}

@Entity('tbl_user_department')
export class UserDepartmentEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => DepartmentEntity, (department) => department.userDepartments, { onDelete: 'CASCADE' })
  department: DepartmentEntity;

  @ManyToOne(() => AccountEntity, (account) => account.userDepartments, { onDelete: 'CASCADE' })
  account: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;
}