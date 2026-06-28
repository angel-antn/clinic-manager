import { registerEnumType } from '@nestjs/graphql';

export enum Granularity {
  day = 'day',
  week = 'week',
  month = 'month',
}

registerEnumType(Granularity, { name: 'Granularity' });
