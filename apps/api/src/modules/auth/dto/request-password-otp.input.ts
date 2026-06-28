import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class RequestPasswordOtpInput {
  @Field()
  email: string;
}
