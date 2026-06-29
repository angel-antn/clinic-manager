import { Resolver, Query, Mutation, Args, ResolveField, Parent, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { MedicalRecordEntry } from './medical-record-entry.entity';
import { MedicalRecordEntryService } from './medical-record-entry.service';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Role } from '../../common/enums/role.enum';
import { AppUser } from '../appUser/app-user.entity';
import { AppUserService } from '../appUser/app-user.service';
import { CreateMedicalEntryInput } from './dto/create-medical-entry.input';
import { UpdateMedicalEntryInput } from './dto/update-medical-entry.input';
import { MedicalEntriesFilterInput } from './dto/medical-entries-filter.input';
import { PaginatedMedicalEntries } from './dto/paginated-medical-entries.output';
/* PLOP_INJECT_IMPORT */

@Resolver(() => MedicalRecordEntry)
export class MedicalRecordEntryResolver {
  constructor(
    private readonly medicalRecordEntryService: MedicalRecordEntryService,
    private readonly appUserService: AppUserService,
  ) {}

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(Role.admin)
  @Mutation(() => MedicalRecordEntry)
  createMedicalEntry(
    @Args('input') input: CreateMedicalEntryInput,
    @CurrentUser() currentUser: AppUser,
  ): Promise<MedicalRecordEntry> {
    return this.medicalRecordEntryService.createEntry(
      input.patientId,
      input.visitDate,
      input.reason,
      input.diagnosis,
      input.icd10Code,
      input.treatment,
      input.notes,
      currentUser.id,
    );
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => PaginatedMedicalEntries)
  medicalEntries(
    @Args('patientId', { type: () => ID }) patientId: string,
    @Args('filter', { nullable: true }) filter: MedicalEntriesFilterInput | undefined,
    @CurrentUser() currentUser: AppUser,
  ): Promise<PaginatedMedicalEntries> {
    const isAdmin = currentUser.role === Role.admin;
    return this.medicalRecordEntryService.findByPatient(patientId, {
      page: filter?.page,
      limit: filter?.limit,
      ...(isAdmin && {
        dateFrom: filter?.dateFrom,
        dateTo: filter?.dateTo,
        diagnosis: filter?.diagnosis,
      }),
    });
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => MedicalRecordEntry)
  medicalEntry(@Args('id', { type: () => ID }) id: string): Promise<MedicalRecordEntry> {
    return this.medicalRecordEntryService.findById(id);
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(Role.admin)
  @Mutation(() => MedicalRecordEntry)
  updateMedicalEntry(
    @Args('input') input: UpdateMedicalEntryInput,
    @CurrentUser() currentUser: AppUser,
  ): Promise<MedicalRecordEntry> {
    return this.medicalRecordEntryService.updateEntry(
      input.id,
      {
        visitDate: input.visitDate,
        reason: input.reason,
        diagnosis: input.diagnosis,
        icd10Code: input.icd10Code,
        treatment: input.treatment,
        notes: input.notes,
      },
      currentUser.id,
    );
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(Role.admin)
  @Mutation(() => Boolean)
  deleteMedicalEntry(@Args('id', { type: () => ID }) id: string): Promise<boolean> {
    return this.medicalRecordEntryService.deleteEntry(id);
  }

  @ResolveField('createdBy', () => AppUser, { nullable: true })
  createdBy(@Parent() entry: MedicalRecordEntry): Promise<AppUser | null> {
    return this.appUserService.findById(entry.createdById);
  }

  /* PLOP_INJECT_QUERY */

  /* PLOP_INJECT_MUTATION */
}
