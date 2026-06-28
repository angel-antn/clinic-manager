import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppUser } from './app-user.entity';
import { AppUserService } from './app-user.service';
import { AppUserResolver } from './app-user.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([AppUser])],
  providers: [AppUserService, AppUserResolver],
  exports: [AppUserService],
})
export class AppUserModule {}
