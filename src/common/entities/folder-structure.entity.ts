import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn,Tree, TreeChildren, TreeParent, UpdateDateColumn } from "typeorm";
import { Account } from "./account.entity";
import { Department } from "./department.entity";
import { EntitySettingsTable } from "./entity-settings.entity";
import { FolderType } from "./folder-type.entity";

@Entity("tbl_folder_structure")
@Tree("closure-table")
export class FolderStructure {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({nullable:false})
    folder_name: string;

    @Column({nullable:true})
    field_name: string;

    @Column({nullable:false,default:"1.0.0"})
    version: string

    @Column({nullable:true})
    sub_folder_count:number

    @TreeChildren()
    sub_folder: FolderStructure[];
  
    @TreeParent()
    parent: FolderStructure;

    @Column({ type: 'boolean',default:false })
    is_root: boolean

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

    @Column({ type: 'boolean', default: false })
    is_deleted: boolean;

    @Column({ type: 'boolean',default:false })
    is_multiple: boolean;

    @Column()
    folder_path: string;

    @OneToMany(() => EntitySettingsTable, (entity) => entity.structure)
    entity_settings: EntitySettingsTable[];

    @ManyToOne(() => FolderType, (folder_type) => folder_type.folder_structure)
    folder_type: FolderType[];

    @Column({ type: 'boolean', default: false })
    is_temp: boolean;


    public bind(obj) {
        if (obj.id !== undefined) this.id = obj.id;
        if (obj.folder_name !== undefined) this.folder_name = obj.folder_name;
        if (obj.field_name !== undefined) this.field_name = obj.field_name;
        if (obj.version !== undefined) this.version = obj.version;
        if (obj.parent !== undefined) this.parent = obj.parent;
        if (obj.sub_folder_count !== undefined) this.sub_folder_count = obj.sub_folder_count;
        if (obj.sub_folder !== undefined) this.sub_folder = obj.sub_folder;
        if (obj.is_root !== undefined) this.is_root = obj.is_root;
        if (obj.department !== undefined) this.department = obj.department;
        if (obj.created_by !== undefined) this.created_by = obj.created_by;
        if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
        if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
        if (obj.created_at !== undefined) this.created_at = obj.created_at;
        if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
        if (obj.is_active !== undefined) this.is_active = obj.is_active;
        if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;
        if (obj.is_deleted !== undefined) this.is_deleted = obj.is_deleted;
        if (obj.is_multiple !== undefined) this.is_multiple = obj.is_multiple;
        if (obj.folder_path !== undefined) this.folder_path = obj.folder_path;
        if (obj.entity_settings !== undefined) this.entity_settings = obj.entity_settings;
        if (obj.folder_type !== undefined) this.folder_type = obj.folder_type;
        if (obj.is_temp !== undefined) this.is_temp = obj.is_temp;
        return this;
    }
}