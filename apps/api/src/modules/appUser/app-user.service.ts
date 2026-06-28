import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { AppUser } from './app-user.entity';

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
}
