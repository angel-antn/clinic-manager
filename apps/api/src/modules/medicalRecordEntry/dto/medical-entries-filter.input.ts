import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class MedicalEntriesFilterInput {
  @Field({ nullable: true })
  dateFrom?: Date;

  @Field({ nullable: true })
  dateTo?: Date;

  @Field({ nullable: true })
  diagnosis?: string;

  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;
}
