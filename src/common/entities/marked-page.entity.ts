import { Account } from "src/common/entities/account.entity";
import {
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Folder } from "./folder.entity";
import { PageMarker } from "./page-marker.entity";

@Entity("tbl_marked_page")
export class MarkedPage {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column()
    page_number: Number;

    @Column()
    page_name: string;

    @Column('longblob')
    page_buffer: Buffer;

    @ManyToOne(() => PageMarker, { onDelete: 'SET NULL' })
    page_mark: PageMarker;

    @Column({ type: 'boolean', default: false })
    is_marked: boolean;

    @ManyToOne(() => Folder, { onDelete: 'SET NULL' })
    folder: Folder;

    @ManyToOne(() => Folder, { onDelete: 'SET NULL' })
    root_folder: Folder;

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
  
    @Column({ type: 'boolean', default: false })
    is_deleted: boolean;

    public bind(obj) {
        if (obj.id !== undefined) this.id = obj.id;
        if (obj.page_number !== undefined) this.page_number = obj.page_number;
        if (obj.page_name !== undefined) this.page_name = obj.page_name;
        if (obj.page_buffer !== undefined) this.page_buffer = obj.page_buffer;
        if (obj.page_mark !== undefined) this.page_mark = obj.page_mark;
        if (obj.is_marked !== undefined) this.is_marked = obj.is_marked;
        if (obj.folder !== undefined) this.folder = obj.folder;
        if (obj.root_folder !== undefined) this.root_folder = obj.root_folder;
        if (obj.created_by !== undefined) this.created_by = obj.created_by;
        if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
        if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
        if (obj.created_at !== undefined) this.created_at = obj.created_at;
        if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
        if (obj.is_active !== undefined) this.is_active = obj.is_active;
        if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
        if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
      return this;
    }
  
}