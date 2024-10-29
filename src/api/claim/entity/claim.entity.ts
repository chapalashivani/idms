import { AccountEntity } from "src/api/account/entity/account.entity";
import { PolicyInfoEntity } from "src/api/policy/entity/policy.entity";
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity('tbl_claim_info')
export class ClaimInfoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  claim_number: number;

  @Column()
  claiment_name: string;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @ManyToOne(() => PolicyInfoEntity, (policy) => policy.claims, { onDelete: 'CASCADE' })
  policy: PolicyInfoEntity;

}

@Entity('tbl_sub_claim_info')
export class SubClaimInfoEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  sub_claim_number: number;

  @Column()
  claiment_name: string;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  createdBy: AccountEntity;

  @ManyToOne(() => AccountEntity, { onDelete: 'SET NULL' })
  updatedBy: AccountEntity;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}