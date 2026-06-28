import { ObjectType, Field, Int } from '@nestjs/graphql';
import { AppUser } from '../app-user.entity';

@ObjectType()
export class PaginatedUsers {
  @Field(() => [AppUser])
  items: AppUser[];

  @Field(() => Int)
  total: number;
}
