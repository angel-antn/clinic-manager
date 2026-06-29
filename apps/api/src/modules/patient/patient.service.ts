import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Patient } from './patient.entity';
import { Sex } from '../../common/enums/sex.enum';

@Injectable()
export class PatientService {
  constructor(
    @InjectRepository(Patient)
    private readonly repository: Repository<Patient>,
  ) {}

  async registerPatient(
    idNumber: string,
    name: string,
    lastName: string,
    birthDate: Date,
    sex: Sex,
    phone: string,
    address: string | undefined,
    createdById: string,
  ): Promise<Patient> {
    const existing = await this.repository.findOne({ where: { idNumber } });
    if (existing) throw new ConflictException('ID number already registered');

    const patient = this.repository.create({
      idNumber,
      name,
      lastName,
      birthDate,
      sex,
      phone,
      address: address ?? null,
      createdById,
    });

    return this.repository.save(patient);
  }

  findMany(search?: string): Promise<Patient[]> {
    if (!search) {
      return this.repository.find({ order: { lastName: 'ASC', name: 'ASC' } });
    }

    return this.repository
      .createQueryBuilder('p')
      .where('p.idNumber = :exact', { exact: search })
      .orWhere('p.name ILIKE :pattern', { pattern: `%${search}%` })
      .orWhere('p.lastName ILIKE :pattern', { pattern: `%${search}%` })
      .orderBy('p.lastName', 'ASC')
      .addOrderBy('p.name', 'ASC')
      .getMany();
  }

  async findById(id: string): Promise<Patient> {
    const patient = await this.repository.findOne({ where: { id } });
    if (!patient) throw new NotFoundException('Patient not found');
    return patient;
  }

  async deletePatient(id: string): Promise<boolean> {
    const patient = await this.repository.findOne({ where: { id } });
    if (!patient) throw new NotFoundException('Patient not found');
    await this.repository.softDelete(id);
    return true;
  }

  async updatePatient(
    id: string,
    updates: {
      name?: string;
      lastName?: string;
      birthDate?: Date;
      sex?: Sex;
      phone?: string;
      address?: string | null;
    },
    updatedById: string,
  ): Promise<Patient> {
    const patient = await this.repository.findOne({ where: { id } });
    if (!patient) throw new NotFoundException('Patient not found');

    if (updates.name !== undefined) patient.name = updates.name;
    if (updates.lastName !== undefined) patient.lastName = updates.lastName;
    if (updates.birthDate !== undefined) patient.birthDate = updates.birthDate;
    if (updates.sex !== undefined) patient.sex = updates.sex;
    if (updates.phone !== undefined) patient.phone = updates.phone;
    if (updates.address !== undefined) patient.address = updates.address;
    patient.updatedById = updatedById;

    return this.repository.save(patient);
  }
}
