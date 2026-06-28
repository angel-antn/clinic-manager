import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class ResetPasswordWithOtpInput {
  @Field()
  email: string;

  @Field()
  otp: string;

  @Field()
  newPassword: string;
}
