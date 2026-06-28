import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class CreateMedicalEntryInput {
  @Field(() => ID)
  patientId: string;

  @Field({ nullable: true })
  visitDate?: Date;

  @Field()
  reason: string;

  @Field()
  diagnosis: string;

  @Field({ nullable: true })
  icd10Code?: string;

  @Field()
  treatment: string;

  @Field({ nullable: true })
  notes?: string;
}
