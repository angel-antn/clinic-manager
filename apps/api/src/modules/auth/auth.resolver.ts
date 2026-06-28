import { Resolver, Mutation, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginInput } from './dto/login.input';
import { AuthPayload } from './dto/auth.output';
import { RequestPasswordOtpInput } from './dto/request-password-otp.input';
import { ResetPasswordWithOtpInput } from './dto/reset-password-with-otp.input';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AppUser } from '../appUser/app-user.entity';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthPayload)
  login(@Args('input') input: LoginInput): Promise<AuthPayload> {
    return this.authService.login(input.email, input.password);
  }

  @Mutation(() => Boolean)
  requestPasswordOtp(@Args('input') input: RequestPasswordOtpInput): Promise<boolean> {
    return this.authService.requestPasswordOtp(input.email);
  }

  @Mutation(() => Boolean)
  resetPasswordWithOtp(@Args('input') input: ResetPasswordWithOtpInput): Promise<boolean> {
    return this.authService.resetPasswordWithOtp(input.email, input.otp, input.newPassword);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => AppUser)
  me(@CurrentUser() user: AppUser): AppUser {
    return user;
  }
}
