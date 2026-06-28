import { InputType, Field, ID } from '@nestjs/graphql';

@InputType()
export class SetUserActiveInput {
  @Field(() => ID)
  id: string;

  @Field()
  isActive: boolean;
}
