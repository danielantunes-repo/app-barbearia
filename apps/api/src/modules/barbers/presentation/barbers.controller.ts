import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import type { BarberResponse } from '@dap-barber/shared-types';

import { CurrentUser, type AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import {
  CreateBarberDto,
  UpdateBarberDto,
  UpdateBarberSchedulesDto,
} from '../application/dtos/barber.dtos';
import { BarbersService } from '../application/barbers.service';

@Controller('barbers')
export class BarbersController {
  constructor(private readonly service: BarbersService) {}

  @Get()
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('active') active?: string,
  ): Promise<BarberResponse[]> {
    return this.service.list(user.barbershopId, active === 'true');
  }

  @Public()
  @Get('public/:slug')
  listPublic(@Param('slug') slug: string): Promise<BarberResponse[]> {
    return this.service.listPublic(slug);
  }

  @Get(':id')
  byId(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<BarberResponse> {
    return this.service.byId(user.barbershopId, id);
  }

  @Roles('OWNER', 'ADMIN')
  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateBarberDto,
  ): Promise<BarberResponse> {
    return this.service.create(user.barbershopId, dto);
  }

  @Roles('OWNER', 'ADMIN')
  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateBarberDto,
  ): Promise<BarberResponse> {
    return this.service.update(user.barbershopId, id, dto);
  }

  @Roles('OWNER', 'ADMIN')
  @Put(':id/schedules')
  updateSchedules(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateBarberSchedulesDto,
  ): Promise<BarberResponse> {
    return this.service.updateSchedules(user.barbershopId, id, dto);
  }

  @Roles('OWNER', 'ADMIN')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    return this.service.remove(user.barbershopId, id);
  }
}
