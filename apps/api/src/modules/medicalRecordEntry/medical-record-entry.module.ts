import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule, InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { MedicalRecordEntry } from './medical-record-entry.entity';
import { MedicalRecordEntryService } from './medical-record-entry.service';
import { MedicalRecordEntryResolver } from './medical-record-entry.resolver';
import { AppUserModule } from '../appUser/app-user.module';

@Module({
  imports: [TypeOrmModule.forFeature([MedicalRecordEntry]), AppUserModule],
  providers: [MedicalRecordEntryService, MedicalRecordEntryResolver],
  exports: [MedicalRecordEntryService],
})
export class MedicalRecordEntryModule implements OnModuleInit {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async onModuleInit() {
    await this.dataSource.query(
      `CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_mre_diagnosis_trgm
       ON medical_record_entry USING gin (diagnosis gin_trgm_ops)`,
    );
  }
}
