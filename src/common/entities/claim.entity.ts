import { Account } from "src/common/entities/account.entity";
import { PolicyInfo } from "src/common/entities/policy.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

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

  @ManyToOne(() => PolicyInfo, (policy) => policy.claims, { onDelete: 'CASCADE' })
  policy: PolicyInfo;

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
}