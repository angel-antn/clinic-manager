import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class UpdateMedicalEntryInput {
  @Field(() => ID)
  id: string;

  @Field({ nullable: true })
  visitDate?: Date;

  @Field({ nullable: true })
  reason?: string;

  @Field({ nullable: true })
  diagnosis?: string;

  @Field({ nullable: true })
  icd10Code?: string | null;

  @Field({ nullable: true })
  treatment?: string;

  @Field({ nullable: true })
  notes?: string | null;
}
