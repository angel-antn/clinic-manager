import { Resolver, Query, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';
import { StatisticsService } from './statistics.service';
import { PatientVisitStats } from './dto/patient-visit-stats.output';
import { DiagnosisRankItem } from './dto/frequent-diagnoses.output';
import { GlobalVisitStats } from './dto/global-visit-stats.output';
import { DateRangeInput } from './dto/date-range.input';
import { Granularity } from './dto/granularity.enum';

@Resolver()
@UseGuards(GqlAuthGuard, RolesGuard)
@Roles(Role.admin)
export class StatisticsResolver {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Query(() => PatientVisitStats)
  patientVisitStats(
    @Args('patientId', { type: () => ID }) patientId: string,
  ): Promise<PatientVisitStats> {
    return this.statisticsService.patientVisitStats(patientId);
  }

  @Query(() => [DiagnosisRankItem])
  frequentDiagnoses(
    @Args('patientId', { type: () => ID, nullable: true }) patientId?: string,
    @Args('dateRange', { nullable: true }) dateRange?: DateRangeInput,
  ): Promise<DiagnosisRankItem[]> {
    return this.statisticsService.frequentDiagnoses(patientId, dateRange);
  }

  @Query(() => GlobalVisitStats)
  globalVisitStats(
    @Args('granularity', { type: () => Granularity }) granularity: Granularity,
    @Args('dateRange', { nullable: true }) dateRange?: DateRangeInput,
  ): Promise<GlobalVisitStats> {
    return this.statisticsService.globalVisitStats(granularity, dateRange);
  }
}
