import { Uuid } from "@elastic/elasticsearch/lib/api/types";
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Timestamp, UpdateDateColumn } from "typeorm";
import { UUID } from "typeorm/driver/mongodb/bson.typings";

@Entity("tbl_basic_information")
export class BasicInformation {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ nullable: true, type: 'uuid' })
    temp_id: string;

    @Column({ nullable: true })
    filename: string;

    @Column({ nullable: true })
    claim_number: string;

    @Column({ nullable: true })
    department_name: string;

    @Column({ nullable: true })
    insured_name: string;

    @Column({ nullable: true,type:'date' })
    incident_date: Date;

    @Column({ nullable: true })
    vin_no: string;

    @Column({ nullable: true })
    loss_type: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    modified_at: Date;

    @Column({ nullable: true,type:'timestamp' })
    time_stamp: Timestamp;
}
