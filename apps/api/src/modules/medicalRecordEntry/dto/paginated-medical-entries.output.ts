import { ObjectType, Field, Int } from '@nestjs/graphql';
import { MedicalRecordEntry } from '../medical-record-entry.entity';

@ObjectType()
export class PaginatedMedicalEntries {
  @Field(() => [MedicalRecordEntry])
  items: MedicalRecordEntry[];

  @Field(() => Int)
  total: number;
}
