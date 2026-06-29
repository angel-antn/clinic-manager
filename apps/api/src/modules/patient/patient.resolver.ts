import { Resolver, Query, Mutation, Args, ResolveField, Parent, Int, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Patient } from './patient.entity';
import { PatientService } from './patient.service';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AppUser } from '../appUser/app-user.entity';
import { RegisterPatientInput } from './dto/register-patient.input';
import { UpdatePatientInput } from './dto/update-patient.input';
/* PLOP_INJECT_IMPORT */

@Resolver(() => Patient)
@UseGuards(GqlAuthGuard)
export class PatientResolver {
  constructor(private readonly patientService: PatientService) {}

  @Mutation(() => Patient)
  registerPatient(
    @Args('input') input: RegisterPatientInput,
    @CurrentUser() currentUser: AppUser,
  ): Promise<Patient> {
    return this.patientService.registerPatient(
      input.idNumber,
      input.name,
      input.lastName,
      input.birthDate,
      input.sex,
      input.phone,
      input.address,
      currentUser.id,
    );
  }

  @Query(() => [Patient])
  patients(@Args('search', { nullable: true }) search?: string): Promise<Patient[]> {
    return this.patientService.findMany(search);
  }

  @Query(() => Patient)
  patient(@Args('id', { type: () => ID }) id: string): Promise<Patient> {
    return this.patientService.findById(id);
  }

  @Mutation(() => Boolean)
  deletePatient(
    @Args('id', { type: () => ID }) id: string,
  ): Promise<boolean> {
    return this.patientService.deletePatient(id);
  }

  @Mutation(() => Patient)
  updatePatient(
    @Args('input') input: UpdatePatientInput,
    @CurrentUser() currentUser: AppUser,
  ): Promise<Patient> {
    return this.patientService.updatePatient(
      input.id,
      {
        name: input.name,
        lastName: input.lastName,
        birthDate: input.birthDate,
        sex: input.sex,
        phone: input.phone,
        address: input.address,
      },
      currentUser.id,
    );
  }

  @ResolveField('age', () => Int)
  calculateAge(@Parent() patient: Patient): number {
    const today = new Date();
    const birth = new Date(patient.birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }

  /* PLOP_INJECT_QUERY */

  /* PLOP_INJECT_MUTATION */
}
