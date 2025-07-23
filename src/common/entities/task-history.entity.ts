import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn,JoinTable,OneToMany,ManyToMany } from "typeorm";
import { Account } from "./account.entity";
import { Folder } from "./folder.entity";
import { TaskTable } from "./task.entity";
import { StepsTable } from "./steps.entity";
import { Status } from "./status.entity";
import { TaskMasterTable } from "./task-master.entity";

  export enum StatusType {
    UNASSIGNED = "unassigned",
    TODO = "todo",
    IN_PROGRESS = "in_progress",
    IN_REVIEW = "in_review",
    COMPLETED = "completed",
  }

  export enum PriorityType {
    HIGHEST = 1,
    HIGH = 2,
    MEDIUM = 3,
    LOW = 4,
    LEAST = 5,
  }

  export enum Operation {
    CREATE = "create",
    UPDATE = "update",
    LOCK = "lock",
    UNLOCK = "un_lock",
    REASSIGN="reassign"
  }


@Entity('tbl_task_history')
export class TaskHistory{
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @ManyToOne(() => Account, { onDelete: "SET NULL" })
    assigned_to:Account

    @ManyToOne(() => Account, { onDelete: "SET NULL" })
    assigned_from:Account

    @ManyToOne(() => TaskMasterTable, { nullable: true })
    @JoinColumn()
    task_master: TaskMasterTable;

    @Column({nullable:true})
    date_initiated:Date
    
    @Column({nullable:true})
    document_date_captured:Date
    
    @ManyToOne(()=>TaskTable,{onDelete:"SET NULL"})
    task: TaskTable

    @ManyToOne(() => Folder, { onDelete: "SET NULL" })
    folder: Folder;

    @Column({ nullable:true})
    document_name: string;

    @Column({ nullable:true})
    folder_name: string;

    @Column({ nullable:true})
    document_type: string;

    @Column({ nullable:true})
    document_description: string;

    @Column({ nullable:true})
    folder_type: string;


    @Column({ nullable:true})
    department: string;

    @Column({ nullable:true})
    modified_date: Date;

    @Column({ nullable:true})
    file_number: string;

    @Column({ nullable:true})
    file_name: string;

    @Column({nullable:true})
    file_type:string

    @Column({ nullable:true})
    sub_claim_number: string;

    @ManyToOne(() => StepsTable, { onDelete: "SET NULL" })
    step: StepsTable;

    @ManyToOne(()=>Status,{onDelete:"SET NULL"})
    status?: Status;

    @Column({ type: "enum",enum: PriorityType})
    priority: PriorityType;

    @ManyToOne(() => Account, { onDelete: "SET NULL" })
    created_by: Account;

    @Column({ type: "timestamp", nullable: true })
    due_date?: Date;

    @Column({ type: 'boolean', default: true })
    is_active: boolean;

    @Column({ type: 'boolean', default: false })
    is_deleted: boolean;

    @Column({ type: 'boolean', default: true })
    is_latest: boolean;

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

    @Column({ type: "enum",enum: Operation})
    operation: Operation;

    @Column({type: "timestamp", nullable: true })
    end_time:Date

    @Column({type: "timestamp", nullable: true})
    start_time:Date

    public bind(obj){
        if (obj.id !== undefined) this.id = obj.id;
        if (obj.assigned_to !== undefined) this.assigned_to = obj.assigned_to;
        if (obj.date_initiated !== undefined) this.date_initiated = obj.date_initiated;
        if (obj.document_name !== undefined) this.document_name = obj.document_name;
        if (obj.folder_type !== undefined) this.folder_type = obj.folder_type;
        if (obj.document_type !== undefined) this.document_type = obj.document_type;
        if (obj.folder_name !== undefined) this.folder_name = obj.folder_name;
        if (obj.folder !== undefined) this.folder = obj.folder;
        if (obj.file_number !== undefined) this.file_number = obj.file_number;
        if (obj.file_name !== undefined) this.file_name = obj.file_name;
        if (obj.sub_claim_number !== undefined) this.sub_claim_number = obj.sub_claim_number;
        if (obj.document_date_captured!== undefined) this.document_date_captured = obj.document_date_captured;
        if (obj.department !== undefined) this.department = obj.department;
        if (obj.modified_date !== undefined) this.modified_date = obj.modified_date;
        if (obj.status !== undefined) this.status = obj.status;
        if (obj.step !== undefined) this.step = obj.step;
        if (obj.priority !== undefined) this.priority = obj.priority;
        if (obj.is_active !== undefined) this.is_active = obj.is_active;
        if (obj.task !== undefined) this.task = obj.task;
        if (obj.created_at !== undefined) this.created_at = obj.created_at;
        if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
        if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
        if (obj.created_by !== undefined) this.created_by = obj.created_by;
        if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
        if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
        if (obj.due_date !== undefined) this.due_date = obj.due_date;
        if (obj.is_latest !== undefined) this.is_latest = obj.is_latest;
        if (obj.operation !== undefined) this.operation = obj.operation;
        if(obj.file_type!==undefined) this.file_type=obj.file_type;
        if(obj.task_master!==undefined) this.task_master=obj.task_master;
        if (obj.assigned_from!==undefined) this.assigned_from=obj.assigned_from;
        if (obj.document_description!==undefined) this.document_description=obj.document_description;
        if (obj.end_time!==undefined) this.end_time=obj.end_time;
        if (obj.start_time!==undefined) this.start_time=obj.start_time;
        return this; 
    }

}
