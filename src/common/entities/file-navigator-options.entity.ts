import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { Account } from "./account.entity";


export enum DisplayOptions {
    SHOW = 'show',
    AUTO_HIDE = 'auto_hide',
  }

  export enum RelatedFilesOptions {
    FLAT_LIST = 'flat_list',
    GROUP_BY_TYPE = 'group_by_type',
    AUTO_HIDE='auto_hide',
    SHOW="show"
  }

@Entity("tbl_file_navigator_options")
export class FileNavigatorOptions {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    // @Column({
    //     type: 'enum',
    //     enum: RelatedFilesOptions,
    //    // default: RelatedFilesOptions.FLAT_LIST,
    // })
    // related_files: RelatedFilesOptions[];

    @Column({
        type: 'simple-array',
      })
      related_files: RelatedFilesOptions[];

    @Column({
        type: 'enum',
        enum: DisplayOptions,
        default: DisplayOptions.AUTO_HIDE,
    })
    marked_pages: DisplayOptions[];

    @Column({
        type: 'enum',
        enum: DisplayOptions,
        default: DisplayOptions.AUTO_HIDE,
    })
    diaries: DisplayOptions;

    @Column({
        type: 'enum',
        enum: DisplayOptions,
        default: DisplayOptions.AUTO_HIDE,
    })
    tasks: DisplayOptions;

    
    @CreateDateColumn({ name: 'created_at' })
    created_at: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updated_at: Date;

    @Column({ type: "timestamp", nullable: true })
    deleted_at?: Date;

    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    created_by: Account;

    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    updated_by: Account;

    @ManyToOne(() => Account, { nullable: true })
    @JoinColumn()
    deleted_by: Account;

    @Column({ type: "boolean", default: true })
    is_active: boolean;

    @Column({ type: 'boolean', default: false  })
    is_deleted: boolean;

    public bind(obj) {
        if (obj.related_files !== undefined) this.related_files = obj.related_files; // Handles array
        if (obj.marked_pages !== undefined) this.marked_pages = obj.marked_pages;   // Handles string
        if (obj.diaries !== undefined) this.diaries = obj.diaries;
        if (obj.tasks !== undefined) this.tasks = obj.tasks;
        if (obj.created_by !== undefined) this.created_by = obj.created_by;
        if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
        if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
        if (obj.created_at !== undefined) this.created_at = obj.created_at;
        if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
        if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
        if (obj.is_active !== undefined) this.is_active = obj.is_active;
        if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
        return this;
      }

}