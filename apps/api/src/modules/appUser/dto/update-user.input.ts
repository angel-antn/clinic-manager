import { InputType, Field, ID } from '@nestjs/graphql';
import { Role } from '../../../common/enums/role.enum';

@InputType()
export class UpdateUserInput {
  @Field(() => ID)
  id: string;

  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  lastName?: string;

  @Field(() => Role, { nullable: true })
  role?: Role;
}
