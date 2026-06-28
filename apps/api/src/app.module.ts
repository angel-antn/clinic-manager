import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { SdlController } from './graphql/sdl.controller';
import { AppUserModule } from './modules/appUser/app-user.module';
import { AuthModule } from './modules/auth/auth.module';
import { PatientModule } from './modules/patient/patient.module';
import { MedicalRecordEntryModule } from './modules/medicalRecordEntry/medical-record-entry.module';
import { StatisticsModule } from './modules/statistics/statistics.module';
/* PLOP_INJECT_IMPORT */

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      playground: true,
      introspection: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV === 'development',
    }),
    AppUserModule,
    AuthModule,
    PatientModule,
    MedicalRecordEntryModule,
    StatisticsModule,
    /* PLOP_INJECT_MODULE */
  ],
  controllers: [SdlController],
})
export class AppModule {}
