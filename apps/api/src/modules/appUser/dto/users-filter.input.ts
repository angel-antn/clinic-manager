import { InputType, Field, Int } from '@nestjs/graphql';

@InputType()
export class UsersFilterInput {
  @Field({ nullable: true })
  search?: string;

  @Field(() => Int, { nullable: true })
  page?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;
}
