import { Account } from "src/common/entities/account.entity";
import { PolicyInfo } from "src/common/entities/policy.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_claim_info')
export class ClaimInfo {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  claim_number: number;

  @Column()
  claiment_name: string;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updatedBy: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  created_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @Column({ type: "timestamp", nullable: true })
  deleted_at?: Date;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @ManyToOne(() => PolicyInfo, (policy) => policy.claims, {
    onDelete: "CASCADE",
  })
  policy: PolicyInfo;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.claim_number !== undefined) this.claim_number = obj.claim_number;
    if (obj.claiment_name !== undefined) this.claiment_name = obj.claiment_name;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.policy !== undefined) this.policy = obj.policy;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;

    return this;
  }

}

@Entity('tbl_sub_claim_info')
export class SubClaimInfoEntity {
  @PrimaryGeneratedColumn("uuid")
  id: string;
  
  @Column()
  sub_claim_number: number;

  @Column()
  claiment_name: string;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updatedBy: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  created_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  updated_by: Account;

  @ManyToOne(() => Account, { nullable: true })
  @JoinColumn()
  deleted_by: Account;

  @Column({ type: "timestamp", nullable: true })
  deleted_at?: Date;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  public bind(obj) {
    if (obj.id !== undefined) this.id = obj.id;
    if (obj.sub_claim_number !== undefined)
      this.sub_claim_number = obj.sub_claim_number;
    if (obj.claiment_name !== undefined) this.claiment_name = obj.claiment_name;
    if (obj.created_by !== undefined) this.created_by = obj.created_by;
    if (obj.updated_by !== undefined) this.updated_by = obj.updated_by;
    if (obj.created_at !== undefined) this.created_at = obj.created_at;
    if (obj.updated_at !== undefined) this.updated_at = obj.updated_at;
    if (obj.is_active !== undefined) this.is_active = obj.is_active;
    if (obj.deleted_by !== undefined) this.deleted_by = obj.deleted_by;
    if (obj.deleted_at !== undefined) this.deleted_at = obj.deleted_at;

    return this;
  }
}