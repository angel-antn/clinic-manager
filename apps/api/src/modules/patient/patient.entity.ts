import { ObjectType, Field, ID } from '@nestjs/graphql';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Sex } from '../../common/enums/sex.enum';

@ObjectType()
@Entity('patient')
export class Patient {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ name: 'id_number', length: 50, unique: true })
  idNumber: string;

  @Field()
  @Column({ length: 100 })
  name: string;

  @Field()
  @Column({ name: 'last_name', length: 100 })
  lastName: string;

  @Field()
  @Column({
    name: 'birth_date',
    type: 'date',
    transformer: { to: (v) => v, from: (v) => (v ? new Date(v) : v) },
  })
  birthDate: Date;

  @Field(() => Sex)
  @Column({ type: 'enum', enum: Sex })
  sex: Sex;

  @Field()
  @Column({ length: 30 })
  phone: string;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  address: string | null;

  @Column({ name: 'created_by_id' })
  createdById: string;

  @Column({ name: 'updated_by_id', nullable: true })
  updatedById: string | null;

  @Field()
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @Field({ nullable: true })
  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date | null;
}
