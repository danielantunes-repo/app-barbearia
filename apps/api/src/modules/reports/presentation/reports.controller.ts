import { Controller, Get, Query } from '@nestjs/common';
import { ValidationError } from '@dap-barber/domain';
import type { DashboardStats, RevenueReport } from '@dap-barber/shared-types';

import { CurrentUser, type AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { ReportsService } from '../application/reports.service';

@Controller('reports')
@Roles('OWNER', 'ADMIN')
export class ReportsController {
  constructor(private readonly service: ReportsService) {}

  @Get('dashboard')
  dashboard(@CurrentUser() user: AuthenticatedUser): Promise<DashboardStats> {
    return this.service.dashboard(user.barbershopId);
  }

  @Get('revenue')
  revenue(
    @CurrentUser() user: AuthenticatedUser,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('barberId') barberId?: string,
  ): Promise<RevenueReport> {
    if (!startDate || !endDate) throw new ValidationError('startDate and endDate required');
    return this.service.revenue(user.barbershopId, startDate, endDate, barberId);
  }
}
