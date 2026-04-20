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
import type { ClientResponse } from '@dap-barber/shared-types';

import { CurrentUser, type AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { ClientsService } from '../application/clients.service';
import { CreateClientDto, UpdateClientDto } from '../application/dtos/client.dtos';

@Controller('clients')
@Roles('OWNER', 'ADMIN', 'BARBER')
export class ClientsController {
  constructor(private readonly service: ClientsService) {}

  @Get()
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query('search') search?: string,
  ): Promise<ClientResponse[]> {
    return this.service.list(user.barbershopId, search);
  }

  @Get(':id')
  byId(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<ClientResponse> {
    return this.service.byId(user.barbershopId, id);
  }

  @Get(':id/history')
  history(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.service.history(user.barbershopId, id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateClientDto,
  ): Promise<ClientResponse> {
    return this.service.create(user.barbershopId, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateClientDto,
  ): Promise<ClientResponse> {
    return this.service.update(user.barbershopId, id, dto);
  }

  @Roles('OWNER', 'ADMIN')
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<void> {
    return this.service.remove(user.barbershopId, id);
  }
}
