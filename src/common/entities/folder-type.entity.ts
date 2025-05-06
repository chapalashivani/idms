import { Account } from 'src/common/entities/account.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { Department } from './department.entity';
import { FolderStructure } from './folder-structure.entity';

@Entity('tbl_folder_type')
export class FolderType {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  name: string;

  @ManyToOne(() => Department, { onDelete: 'SET NULL' })
  department: Department;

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

  @OneToMany(() => FolderStructure, (folder_structure) => folder_structure.folder_type)
  folder_structure: FolderStructure[];

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.name !== undefined) this.name = obj.name;
    if (obj.department !== undefined) this.department = obj.department;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.folder_structure !== undefined) this.folder_structure = obj.folder_structure;
    return this;
  }
}