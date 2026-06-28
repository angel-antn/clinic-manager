import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppUserService } from '../appUser/app-user.service';
import { MailService } from '../mail/mail.service';

const OTP_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly appUserService: AppUserService,
    private readonly jwtService: JwtService,
    private readonly mailService: MailService,
  ) {}

  async login(email: string, password: string): Promise<{ accessToken: string }> {
    const user = await this.appUserService.findByEmail(email);

    const isValid =
      user &&
      user.isActive &&
      (await this.appUserService.comparePassword(password, user.passwordHash));

    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      accessToken: this.jwtService.sign({ sub: user.id, role: user.role }),
    };
  }

  async requestPasswordOtp(email: string): Promise<boolean> {
    const user = await this.appUserService.findByEmail(email);

    if (user) {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpHash = await this.appUserService.hashPassword(otp);
      const expiresAt = new Date(Date.now() + OTP_TTL_MS);

      await this.appUserService.saveOtp(user.id, otpHash, expiresAt);
      await this.mailService.sendOtp(user.email, otp);
    }

    return true;
  }

  async resetPasswordWithOtp(email: string, otp: string, newPassword: string): Promise<boolean> {
    if (newPassword.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }

    const user = await this.appUserService.findByEmail(email);
    const invalidOtp = !user || !user.otpCodeHash || !user.otpExpiresAt;

    if (invalidOtp || new Date() > user!.otpExpiresAt!) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const isOtpValid = await this.appUserService.comparePassword(otp, user!.otpCodeHash!);

    if (!isOtpValid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    const newHash = await this.appUserService.hashPassword(newPassword);
    await this.appUserService.updatePasswordAndClearOtp(user!.id, newHash);

    return true;
  }
}
