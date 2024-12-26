import { Account } from "src/common/entities/account.entity";
import { ClaimInfo } from "src/common/entities/claim.entity";

import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_policy_info')
export class PolicyInfo {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column()
  policy_number: number;

  @Column()
  policy_date: Date;

  @Column()
  liability: string;

  @OneToMany(() => ClaimInfo, (claim) => claim.policy, { cascade: true })
  claims: ClaimInfo[];

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  createdBy: Account;

  @ManyToOne(() => Account, { onDelete: 'SET NULL' })
  updatedBy: Account;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}