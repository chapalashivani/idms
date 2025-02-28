import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Account } from "./account.entity";
import { FileTreeSettings } from "./file-tree-settings.entity";

@Entity('tbl_file_tree_options')
export class FileTreeOptions {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  name: string;

  @ManyToOne(() => FileTreeSettings, (fileTreeSetting) => fileTreeSetting.file_tree_options)
  file_tree_setting: FileTreeSettings;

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

  @Column({ type: 'boolean',nullable:true})
  is_selected: boolean;
  
  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.name !== undefined) this.name = obj.name;
    if (obj.file_tree_setting !== undefined) this.file_tree_setting = obj.file_tree_setting;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.is_selected !== undefined) this.is_selected = obj.is_selected;
    return this;
  }
}