import { ObjectType, Field, ID } from '@nestjs/graphql';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@ObjectType()
@Entity('medical_record_entry')
@Index('idx_mre_patient_id', ['patientId'])
@Index('idx_mre_patient_visit', ['patientId', 'visitDate'])
@Index('idx_mre_visit_date', ['visitDate'])
export class MedicalRecordEntry {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field(() => ID)
  @Column({ name: 'patient_id' })
  patientId: string;

  @Field()
  @Column({
    name: 'visit_date',
    type: 'date',
    transformer: { to: (v) => v, from: (v) => (v ? new Date(v) : v) },
  })
  visitDate: Date;

  @Field()
  @Column({ type: 'text' })
  reason: string;

  @Field()
  @Column({ type: 'text' })
  diagnosis: string;

  @Field({ nullable: true })
  @Column({ name: 'icd10_code', length: 10, nullable: true })
  icd10Code: string | null;

  @Field()
  @Column({ type: 'text' })
  treatment: string;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'created_by_id' })
  createdById: string;

  @Field()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Field({ nullable: true })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date | null;

  @Column({ name: 'updated_by_id', nullable: true })
  updatedById: string | null;
}
