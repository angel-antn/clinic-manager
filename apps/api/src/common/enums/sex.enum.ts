import { registerEnumType } from '@nestjs/graphql';

export enum Sex {
  male = 'male',
  female = 'female',
  other = 'other',
}

registerEnumType(Sex, { name: 'Sex' });
