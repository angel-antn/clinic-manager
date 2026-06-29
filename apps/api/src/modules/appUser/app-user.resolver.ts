import { Resolver, Query, Mutation, Args, Int, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AppUser } from './app-user.entity';
import { AppUserService } from './app-user.service';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { CreateUserInput } from './dto/create-user.input';
import { CreateUserPayload } from './dto/create-user.output';
import { UsersFilterInput } from './dto/users-filter.input';
import { PaginatedUsers } from './dto/paginated-users.output';
import { UpdateUserInput } from './dto/update-user.input';
import { SetUserActiveInput } from './dto/set-user-active.input';
/* PLOP_INJECT_IMPORT */

@Resolver(() => AppUser)
export class AppUserResolver {
  constructor(private readonly appUserService: AppUserService) {}

  @Query(() => Boolean, { name: '_health' })
  health(): boolean {
    return true;
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(Role.admin)
  @Mutation(() => CreateUserPayload)
  createUser(
    @Args('input') input: CreateUserInput,
    @CurrentUser() currentUser: AppUser,
  ): Promise<CreateUserPayload> {
    return this.appUserService.createUser(
      input.name,
      input.lastName,
      input.email,
      input.role,
      currentUser.id,
    );
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(Role.admin)
  @Query(() => PaginatedUsers)
  users(
    @Args('filter', { nullable: true }) filter?: UsersFilterInput,
  ): Promise<PaginatedUsers> {
    return this.appUserService.findMany(
      filter?.search,
      filter?.page ?? 1,
      filter?.limit ?? 20,
    );
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(Role.admin)
  @Mutation(() => AppUser)
  updateUser(
    @Args('input') input: UpdateUserInput,
    @CurrentUser() currentUser: AppUser,
  ): Promise<AppUser> {
    return this.appUserService.updateUser(
      input.id,
      { name: input.name, lastName: input.lastName, role: input.role },
      currentUser.id,
    );
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(Role.admin)
  @Mutation(() => AppUser)
  setUserActive(
    @Args('input') input: SetUserActiveInput,
    @CurrentUser() currentUser: AppUser,
  ): Promise<AppUser> {
    return this.appUserService.setUserActive(
      input.id,
      input.isActive,
      currentUser.id,
    );
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(Role.admin)
  @Mutation(() => Boolean)
  deleteUser(
    @Args('id', { type: () => ID }) id: string,
    @CurrentUser() currentUser: AppUser,
  ): Promise<boolean> {
    return this.appUserService.deleteUser(id, currentUser.id);
  }

  /* PLOP_INJECT_QUERY */

  /* PLOP_INJECT_MUTATION */
}
