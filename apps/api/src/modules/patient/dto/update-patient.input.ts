import { InputType, Field, ID } from '@nestjs/graphql';
import { Sex } from '../../../common/enums/sex.enum';

@InputType()
export class UpdatePatientInput {
  @Field(() => ID)
  id: string;

  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  lastName?: string;

  @Field({ nullable: true })
  birthDate?: Date;

  @Field(() => Sex, { nullable: true })
  sex?: Sex;

  @Field({ nullable: true })
  phone?: string;

  @Field({ nullable: true })
  address?: string | null;
}
