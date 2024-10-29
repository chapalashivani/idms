import { AccountEntity } from "src/api/account/entity/account.entity";
import { ClaimInfoEntity } from "src/api/claim/entity/claim.entity";

import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_policy_info')
export class PolicyInfoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  policy_number: number;

  @Column()
  policy_date: Date;

  @Column()
  liability: string;

  @OneToMany(() => ClaimInfoEntity, (claim) => claim.policy, { cascade: true })
  claims: ClaimInfoEntity[];

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}