import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { StepsTable } from "./steps.entity";
import { Account } from "./account.entity";
import { Department } from "./department.entity";
import { Folder } from "./folder.entity";
import { TaskNotes } from "./task-notes.entity";
import { TaskHistory } from "./task-history.entity";
import { Status } from "./status.entity";
import { FolderType } from "./folder-type.entity";
import { Division } from "./division.entity";
import { TeamTable } from "./team.entity";
import { TaskMasterTable } from "./task-master.entity";

export enum PriorityType {
  HIGHEST = 1,
  HIGH = 2,
  MEDIUM = 3,
  LOW = 4,
  LEAST = 5,
}

export enum StatusType {
  UNASSIGNED = "unassigned",
  TODO = "todo",
  IN_PROGRESS = "in_progress",
  IN_REVIEW = "in_review",
  COMPLETED = "completed",
}

export enum AssignedType {
  USER = "User",
  DEPARTMENT = "Department"
}

@Entity("tbl_task")
export class TaskTable {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "varchar", nullable: true})
  task_id: string;

  @ManyToOne(() => Folder, (folder) => folder.task_details,{ onDelete: "SET NULL" })
  folder: Folder;

  @ManyToOne(() => Folder,{ onDelete: "SET NULL" })
  root_id: Folder;

  @Column({ nullable: true })
  file_number: string;

  @Column({ nullable: true })
  sub_claim_number: string;

  @ManyToOne(() => StepsTable, { onDelete: "SET NULL" })
  step: StepsTable;

  @Column({ type: "date", nullable: true })
  due_date?: Date;

  @Column({ type: "enum", enum: PriorityType, nullable: false })
  priority?: PriorityType;

  @ManyToOne(()=>Status,{onDelete:"SET NULL"})
  status?: Status;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  user: Account;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  assigned_to: Account;

  @ManyToOne(() => Department, { onDelete: "SET NULL" })
  department: Department;

  @ManyToOne(() => FolderType, { onDelete: "SET NULL" })
  file_type: FolderType;

  @ManyToOne(() => Division, { onDelete: "SET NULL" })
  division: Division;

  @OneToMany(
    () => TaskNotes,
    (task_notes) => task_notes.task
  )
  task_notes: TaskNotes[];

  @OneToMany(
    () => TaskHistory,
    (task_history) => task_history.task
  )
  task_history: TaskHistory[];

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  created_by: Account;

  @ManyToOne(() => Account, { onDelete: "SET NULL" })
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @Column({ type: "boolean", default: false })
  is_deleted: boolean;

  @Column({ type: "boolean", default: false })
  is_locked: boolean;

  @ManyToOne(()=> Account, { nullable: true })
  @JoinColumn()
  locked_by: Account;

  @ManyToOne(()=> Account, { nullable: true })
  @JoinColumn()
  released_by: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({ type: "timestamp", nullable: true })
  deleted_at?: Date;

  @ManyToOne(() => TaskMasterTable, { nullable: true })
  @JoinColumn()
  task_master: TaskMasterTable;

  @ManyToMany(() => Account)
  @JoinTable({
    name: 'tbl_task_watchers',
  })
  watchers: Account[];

  @ManyToMany(() => TaskTable)
  @JoinTable({
    name: 'tbl_linked_task',
  })
  linked_task: TaskTable[];
  
  @Column({ type: "int", default: 0 })
  task_reassign_count: number;

  @Column({ type: "enum", enum: AssignedType, nullable: true })
  assigned_type?: AssignedType;

  @Column({ type: "boolean", default: false })
  is_temp: boolean;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.folder !== undefined) this.folder = obj.folder;
    if (obj.root_id !== undefined) this.root_id = obj.root_id;
    if (obj.file_number !== undefined) this.file_number = obj.file_number;
    if (obj.sub_claim_number !== undefined)
      this.sub_claim_number = obj.sub_claim_number;
    if (obj.step !== undefined) this.step = obj.step;
    if (obj.due_date !== undefined) this.due_date = obj.due_date;
    if (obj.priority !== undefined) this.priority = obj.priority;
    if (obj.status !== undefined) this.status = obj.status;
    if (obj.user !== undefined) this.user = obj.user;
    if (obj.assigned_to !== undefined) this.assigned_to = obj.assigned_to;
    if (obj.department !== undefined) this.department = obj.department;
    if (obj.task_notes !== undefined) this.task_notes = obj.task_notes;
    if (obj.task_history !== undefined) this.task_history = obj.task_history;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
    if (obj.is_locked !== undefined) this.is_locked = obj.is_locked;
    if (obj.locked_by !== undefined) this.locked_by = obj.locked_by;
    if (obj.file_type !== undefined) this.file_type = obj.file_type;
    if (obj.division !== undefined) this.division = obj.division;
    if (obj.task_master !== undefined) this.task_master = obj.task_master;
    if (obj.watchers !== undefined) this.watchers = obj.watchers;
    if (obj.linked_task !== undefined) this.linked_task = obj.linked_task;
    if (obj.task_reassign_count !== undefined) this.task_reassign_count = obj.task_reassign_count;
    if (obj.released_by !== undefined) this.released_by = obj.released_by;
    if (obj.assigned_type !== undefined) this.assigned_type = obj.assigned_type;
    if (obj.locked_by !== undefined) this.locked_by = obj.locked_by;
    if (obj.is_temp !== undefined) this.is_temp = obj.is_temp;
    return this;
  }
}
