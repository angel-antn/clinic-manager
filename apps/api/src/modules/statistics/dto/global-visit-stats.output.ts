import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class PeriodVisitCount {
  @Field()
  period: string;

  @Field(() => Int)
  count: number;
}

@ObjectType()
export class GlobalVisitStats {
  @Field(() => [PeriodVisitCount])
  periods: PeriodVisitCount[];

  @Field({ nullable: true })
  peakPeriod: string | null;

  @Field(() => Int)
  totalVisits: number;
}
