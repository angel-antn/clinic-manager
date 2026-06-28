import { InputType, Field } from '@nestjs/graphql';
import { Sex } from '../../../common/enums/sex.enum';

@InputType()
export class RegisterPatientInput {
  @Field()
  idNumber: string;

  @Field()
  name: string;

  @Field()
  lastName: string;

  @Field()
  birthDate: Date;

  @Field(() => Sex)
  sex: Sex;

  @Field()
  phone: string;

  @Field({ nullable: true })
  address?: string;
}
