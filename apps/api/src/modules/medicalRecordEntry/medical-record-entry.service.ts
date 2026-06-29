import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MedicalRecordEntry } from './medical-record-entry.entity';

@Injectable()
export class MedicalRecordEntryService {
  constructor(
    @InjectRepository(MedicalRecordEntry)
    private readonly repository: Repository<MedicalRecordEntry>,
  ) {}

  async createEntry(
    patientId: string,
    visitDate: Date | undefined,
    reason: string,
    diagnosis: string,
    icd10Code: string | undefined,
    treatment: string,
    notes: string | undefined,
    createdById: string,
  ): Promise<MedicalRecordEntry> {
    const entry = this.repository.create({
      patientId,
      visitDate: visitDate ?? new Date(),
      reason,
      diagnosis,
      icd10Code: icd10Code ?? null,
      treatment,
      notes: notes ?? null,
      createdById,
    });
    return this.repository.save(entry);
  }

  async findByPatient(
    patientId: string,
    filter?: { dateFrom?: Date; dateTo?: Date; diagnosis?: string; page?: number; limit?: number },
  ): Promise<{ items: MedicalRecordEntry[]; total: number }> {
    const qb = this.repository
      .createQueryBuilder('e')
      .where('e.patientId = :patientId', { patientId })
      .orderBy('e.visitDate', 'DESC')
      .addOrderBy('e.createdAt', 'DESC');

    if (filter?.dateFrom) {
      qb.andWhere('e.visitDate >= :dateFrom', { dateFrom: filter.dateFrom });
    }
    if (filter?.dateTo) {
      qb.andWhere('e.visitDate <= :dateTo', { dateTo: filter.dateTo });
    }
    if (filter?.diagnosis) {
      qb.andWhere('e.diagnosis ILIKE :diag', { diag: `%${filter.diagnosis}%` });
    }

    if (filter?.limit) {
      const page = filter.page ?? 1;
      qb.skip((page - 1) * filter.limit).take(filter.limit);
    }

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  async findById(id: string): Promise<MedicalRecordEntry> {
    const entry = await this.repository.findOne({ where: { id } });
    if (!entry) throw new NotFoundException('Medical record entry not found');
    return entry;
  }

  async updateEntry(
    id: string,
    updates: {
      visitDate?: Date;
      reason?: string;
      diagnosis?: string;
      icd10Code?: string | null;
      treatment?: string;
      notes?: string | null;
    },
    updatedById: string,
  ): Promise<MedicalRecordEntry> {
    const entry = await this.repository.findOne({ where: { id } });
    if (!entry) throw new NotFoundException('Medical record entry not found');

    if (updates.visitDate !== undefined) entry.visitDate = updates.visitDate;
    if (updates.reason !== undefined) entry.reason = updates.reason;
    if (updates.diagnosis !== undefined) entry.diagnosis = updates.diagnosis;
    if (updates.icd10Code !== undefined) entry.icd10Code = updates.icd10Code;
    if (updates.treatment !== undefined) entry.treatment = updates.treatment;
    if (updates.notes !== undefined) entry.notes = updates.notes;
    entry.updatedById = updatedById;

    return this.repository.save(entry);
  }

  async deleteEntry(id: string): Promise<boolean> {
    const entry = await this.repository.findOne({ where: { id } });
    if (!entry) throw new NotFoundException('Medical record entry not found');
    await this.repository.remove(entry);
    return true;
  }
}
