import { Controller, Get } from '@nestjs/common';
import { GraphQLSchemaHost } from '@nestjs/graphql';
import { printSchema } from 'graphql';

@Controller()
export class SdlController {
  constructor(private readonly schemaHost: GraphQLSchemaHost) {}

  @Get('graphql/sdl')
  getSdl(): string {
    const { schema } = this.schemaHost;
    return printSchema(schema);
  }
}
