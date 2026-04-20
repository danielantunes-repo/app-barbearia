import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import type { AppointmentResponse, AvailableSlot } from '@dap-barber/shared-types';

import { CurrentUser, type AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { AppointmentsService } from '../application/appointments.service';
import { AvailabilityService } from '../application/availability.service';
import {
  AvailabilityQueryDto,
  CancelAppointmentDto,
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from '../application/dtos/appointment.dtos';

@Controller('appointments')
export class AppointmentsController {
  constructor(
    private readonly service: AppointmentsService,
    private readonly availability: AvailabilityService,
  ) {}

  @Get()
  listDay(
    @CurrentUser() user: AuthenticatedUser,
    @Query('date') date: string,
    @Query('barberId') barberId?: string,
  ): Promise<AppointmentResponse[]> {
    return this.service.listDay(user.barbershopId, date, barberId);
  }

  @Get('by-client/:clientId')
  listByClient(
    @CurrentUser() user: AuthenticatedUser,
    @Param('clientId') clientId: string,
  ): Promise<AppointmentResponse[]> {
    return this.service.listByClient(user.barbershopId, clientId);
  }

  @Public()
  @Get('availability/:slug')
  availableSlotsPublic(
    @Param('slug') slug: string,
    @Query() query: AvailabilityQueryDto,
  ): Promise<AvailableSlot[]> {
    return this.availability.availableSlotsBySlug(slug, query);
  }

  @Get('availability')
  availableSlots(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: AvailabilityQueryDto,
  ): Promise<AvailableSlot[]> {
    return this.availability.availableSlots(user.barbershopId, query);
  }

  @Get(':id')
  byId(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<AppointmentResponse> {
    return this.service.byId(user.barbershopId, id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateAppointmentDto,
  ): Promise<AppointmentResponse> {
    return this.service.create(user.barbershopId, user.id, dto);
  }

  @Public()
  @Post('public/:slug')
  async createPublic(
    @Param('slug') slug: string,
    @Body() dto: CreateAppointmentDto,
  ): Promise<AppointmentResponse> {
    const shopId = await this.service.resolveBarbershopBySlug(slug);
    return this.service.create(shopId, null, dto);
  }

  @Roles('OWNER', 'ADMIN', 'BARBER')
  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
  ): Promise<AppointmentResponse> {
    return this.service.update(user.barbershopId, id, dto);
  }

  @Roles('OWNER', 'ADMIN', 'BARBER')
  @Patch(':id/confirm')
  confirm(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<AppointmentResponse> {
    return this.service.confirm(user.barbershopId, id);
  }

  @Roles('OWNER', 'ADMIN', 'BARBER')
  @Patch(':id/start')
  start(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<AppointmentResponse> {
    return this.service.start(user.barbershopId, id);
  }

  @Roles('OWNER', 'ADMIN', 'BARBER')
  @Patch(':id/complete')
  complete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<AppointmentResponse> {
    return this.service.complete(user.barbershopId, id);
  }

  @Patch(':id/cancel')
  cancel(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CancelAppointmentDto,
  ): Promise<AppointmentResponse> {
    return this.service.cancel(user.barbershopId, id, dto);
  }

  @Roles('OWNER', 'ADMIN', 'BARBER')
  @Patch(':id/no-show')
  noShow(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<AppointmentResponse> {
    return this.service.markNoShow(user.barbershopId, id);
  }
}
