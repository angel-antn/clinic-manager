import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class MedicalEntriesFilterInput {
  @Field({ nullable: true })
  dateFrom?: Date;

  @Field({ nullable: true })
  dateTo?: Date;

  @Field({ nullable: true })
  diagnosis?: string;
}
