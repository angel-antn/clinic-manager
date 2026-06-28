import { InputType, Field } from '@nestjs/graphql';
import { Role } from '../../../common/enums/role.enum';

@InputType()
export class CreateUserInput {
  @Field()
  name: string;

  @Field()
  lastName: string;

  @Field()
  email: string;

  @Field(() => Role)
  role: Role;
}
