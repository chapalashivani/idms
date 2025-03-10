import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Account } from "./account.entity";
import { Folder } from "./folder.entity";
import { Department } from "./department.entity";
import { FolderType } from "./folder-type.entity";

export enum Status {
    TODO = "todo",
    IN_PROGRESS = "in_progress",
    IN_REVIEW = "in_review",
    COMPLETED="completed",
    UNASSIGNED="unassigned"
  }

export enum Priority{
    HIGH="high",
    LOW="low",
    MEDIUM="medium",
    LEAST="least"
}

@Entity('tbl_task_history')
export class taskHistory{
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @ManyToOne(() => Account, { onDelete: "SET NULL" })
    assigned_to:Account

    @Column()
    date_initiated:Date
    
    @Column()
    document_date_captured:Date

    @ManyToOne(() => FolderType, { onDelete: "SET NULL" })
    folder_type: FolderType;

 
    // @ManyToOne(()=>Task,{onDelete:"SET NULL"})
    // task: Task

    @ManyToOne(() => Account, { onDelete: "SET NULL" })
    user:Account

    @ManyToOne(() => Folder, { onDelete: "SET NULL" })
    document: Folder;

    @ManyToOne(()=>Department, { onDelete: "SET NULL" })
    department: Department;

    @Column({type: "enum", enum: Status })
    status: Status;

    @Column({ type: "enum",enum: Priority})
    priority: Priority;

    @ManyToOne(() => Account, { onDelete: "SET NULL" })
    created_by: Account;

    @Column({ type: 'boolean', default: true })
    is_active: boolean;

    @Column({ type: 'boolean', default: false })
    is_deleted: boolean;

    @ManyToOne(() => Account, { onDelete: "SET NULL" })
    updated_by: Account;

    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    deleted_by: Account;
    
    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @Column({ type: "timestamp", nullable: true })
    deleted_at?: Date;

    
    public bind(obj){
        if (obj.id !== undefined) this.id = obj.id;
        if (obj. user!== undefined) this.user = obj.user;
        if (obj.assigned_to !== undefined) this.assigned_to = obj.assigned_to;
        if (obj.is_active !== undefined) this.is_active = obj.is_active;
        if (obj.document !== undefined) this.document = obj.document;
        if (obj.department !== undefined) this.department = obj.department;
        if (obj.status !== undefined) this.status = obj.status;
        if (obj.created_at !== undefined) this.created_at = obj.created_at;
        if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
        if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
        if (obj.created_by !== undefined) this.created_by = obj.created_by;
        if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
        if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    
        return this; 
    }

}
