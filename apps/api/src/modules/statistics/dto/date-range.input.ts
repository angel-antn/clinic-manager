import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class DateRangeInput {
  @Field(() => Date, { nullable: true })
  dateFrom?: Date;

  @Field(() => Date, { nullable: true })
  dateTo?: Date;
}
