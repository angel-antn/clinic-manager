import { registerEnumType } from '@nestjs/graphql';

export enum Role {
  admin = 'admin',
  receptionist = 'receptionist',
}

registerEnumType(Role, { name: 'Role' });
