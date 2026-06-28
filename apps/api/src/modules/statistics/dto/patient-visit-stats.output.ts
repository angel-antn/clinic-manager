import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class MonthlyVisitCount {
  @Field()
  month: string;

  @Field(() => Int)
  count: number;
}

@ObjectType()
export class PatientVisitStats {
  @Field(() => Int)
  totalVisits: number;

  @Field(() => Date, { nullable: true })
  firstVisit: Date | null;

  @Field(() => Date, { nullable: true })
  lastVisit: Date | null;

  @Field(() => [MonthlyVisitCount])
  last12Months: MonthlyVisitCount[];

  @Field(() => Float)
  monthlyAverage: number;
}
