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
  Query,
} from '@nestjs/common';
import type { ServiceResponse } from '@dap-barber/shared-types';

import { CurrentUser, type AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { Public } from '../../../shared/decorators/public.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CreateServiceDto, UpdateServiceDto } from '../application/dtos/service.dtos';
import { ServicesService } from '../application/services.service';

@Controller('services')
export class ServicesController {
  constructor(private readonly service: ServicesService) {}

  @Get()
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('active') active?: string,
  ): Promise<ServiceResponse[]> {
    return this.service.list(user.barbershopId, active === 'true');
  }

  @Public()
  @Get('public/:slug')
  listPublic(@Param('slug') slug: string): Promise<ServiceResponse[]> {
    return this.service.listPublic(slug);
  }

  @Get(':id')
  byId(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<ServiceResponse> {
    return this.service.byId(user.barbershopId, id);
  }

  @Roles('OWNER', 'ADMIN')
  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateServiceDto,
  ): Promise<ServiceResponse> {
    return this.service.create(user.barbershopId, dto);
  }

  @Roles('OWNER', 'ADMIN')
  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateServiceDto,
  ): Promise<ServiceResponse> {
    return this.service.update(user.barbershopId, id, dto);
  }

  @Roles('OWNER', 'ADMIN')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    return this.service.remove(user.barbershopId, id);
  }
}
