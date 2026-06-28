import { ObjectType, Field } from '@nestjs/graphql';
import { AppUser } from '../app-user.entity';

@ObjectType()
export class CreateUserPayload {
  @Field(() => AppUser)
  user: AppUser;

  @Field()
  temporaryPassword: string;
}
