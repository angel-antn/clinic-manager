import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class DiagnosisRankItem {
  @Field()
  diagnosis: string;

  @Field(() => Int)
  count: number;

  @Field(() => Float)
  percentage: number;
}
