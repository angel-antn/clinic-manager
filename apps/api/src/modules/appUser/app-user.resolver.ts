import { Resolver, Query } from '@nestjs/graphql';
import { AppUser } from './app-user.entity';
import { AppUserService } from './app-user.service';
/* PLOP_INJECT_IMPORT */

@Resolver(() => AppUser)
export class AppUserResolver {
  constructor(private readonly appUserService: AppUserService) {}

  @Query(() => Boolean, { name: '_health' })
  health(): boolean {
    return true;
  }

  /* PLOP_INJECT_QUERY */

  /* PLOP_INJECT_MUTATION */
}
