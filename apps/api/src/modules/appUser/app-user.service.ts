import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { AppUser } from './app-user.entity';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class AppUserService {
  constructor(
    @InjectRepository(AppUser)
    private readonly repository: Repository<AppUser>,
  ) {}

  hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, 12);
  }

  comparePassword(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  findByEmail(email: string): Promise<AppUser | null> {
    return this.repository.findOne({ where: { email } });
  }

  findById(id: string): Promise<AppUser | null> {
    return this.repository.findOne({ where: { id } });
  }

  async saveOtp(id: string, otpHash: string, expiresAt: Date): Promise<void> {
    await this.repository.update(id, {
      otpCodeHash: otpHash,
      otpExpiresAt: expiresAt,
    });
  }

  async updatePasswordAndClearOtp(id: string, passwordHash: string): Promise<void> {
    await this.repository.update(id, {
      passwordHash,
      otpCodeHash: null,
      otpExpiresAt: null,
    });
  }

  async createUser(
    name: string,
    lastName: string,
    email: string,
    role: Role,
    createdById: string,
  ): Promise<{ user: AppUser; temporaryPassword: string }> {
    const existing = await this.repository.findOne({ where: { email } });
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const temporaryPassword = this.generateTemporaryPassword();
    const passwordHash = await this.hashPassword(temporaryPassword);

    const user = this.repository.create({
      name,
      lastName,
      email,
      role,
      passwordHash,
      createdById,
      isActive: true,
    });

    const saved = await this.repository.save(user);
    return { user: saved, temporaryPassword };
  }

  async findMany(
    search: string | undefined,
    page: number,
    limit: number,
  ): Promise<{ items: AppUser[]; total: number }> {
    const qb = this.repository.createQueryBuilder('u');

    if (search) {
      qb.where(
        'u.name ILIKE :search OR u.lastName ILIKE :search OR u.email ILIKE :search',
        { search: `%${search}%` },
      );
    }

    qb.orderBy('u.name', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  async updateUser(
    id: string,
    updates: { name?: string; lastName?: string; role?: Role },
    updatedById: string,
  ): Promise<AppUser> {
    const user = await this.repository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    if (updates.name !== undefined) user.name = updates.name;
    if (updates.lastName !== undefined) user.lastName = updates.lastName;
    if (updates.role !== undefined) user.role = updates.role;
    user.updatedById = updatedById;

    return this.repository.save(user);
  }

  async deleteUser(id: string, currentUserId: string): Promise<boolean> {
    if (id === currentUserId) {
      throw new BadRequestException('Cannot delete your own account');
    }
    const user = await this.repository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.repository.softDelete(id);
    return true;
  }

  async setUserActive(
    id: string,
    isActive: boolean,
    currentUserId: string,
  ): Promise<AppUser> {
    if (!isActive && id === currentUserId) {
      throw new BadRequestException('Admin cannot deactivate their own account');
    }

    const user = await this.repository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    user.isActive = isActive;
    user.updatedById = currentUserId;

    return this.repository.save(user);
  }

  private generateTemporaryPassword(): string {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    return Array.from({ length: 10 }, () => chars[randomInt(chars.length)]).join('');
  }
}
