import { Body, Controller, Get, Param, Patch, Put } from '@nestjs/common';
import type { BarbershopResponse } from '@dap-barber/shared-types';

import { CurrentUser, type AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { BarbershopsService } from '../application/barbershops.service';
import { UpdateBarbershopDto, UpdateBusinessHoursDto } from '../application/dtos/barbershop.dtos';

@Controller('barbershops')
export class BarbershopsController {
  constructor(private readonly service: BarbershopsService) {}

  @Public()
  @Get('by-slug/:slug')
  bySlug(@Param('slug') slug: string): Promise<BarbershopResponse> {
    return this.service.getBySlug(slug);
  }

  @Get('current')
  current(@CurrentUser() user: AuthenticatedUser): Promise<BarbershopResponse> {
    return this.service.getCurrent(user.barbershopId);
  }

  @Roles('OWNER', 'ADMIN')
  @Patch('current')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateBarbershopDto,
  ): Promise<BarbershopResponse> {
    return this.service.update(user.barbershopId, dto);
  }

  @Roles('OWNER', 'ADMIN')
  @Put('current/business-hours')
  updateHours(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateBusinessHoursDto,
  ): Promise<BarbershopResponse> {
    return this.service.updateHours(user.barbershopId, dto);
  }
}
