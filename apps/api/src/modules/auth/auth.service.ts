import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppUserService } from '../appUser/app-user.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly appUserService: AppUserService,
    private readonly jwtService: JwtService,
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
}
