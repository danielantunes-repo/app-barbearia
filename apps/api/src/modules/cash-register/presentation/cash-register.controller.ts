import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import type { TransactionResponse } from '@dap-barber/shared-types';

import { CurrentUser, type AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CashRegisterService } from '../application/cash-register.service';
import {
  AddItemDto,
  OpenTransactionDto,
  RegisterPaymentDto,
  UpdateTransactionDto,
} from '../application/dtos/transaction.dtos';

@Controller('cash-register')
@Roles('OWNER', 'ADMIN', 'BARBER')
export class CashRegisterController {
  constructor(private readonly service: CashRegisterService) {}

  @Get('open')
  listOpen(@CurrentUser() user: AuthenticatedUser): Promise<TransactionResponse[]> {
    return this.service.listOpen(user.barbershopId);
  }

  @Get(':id')
  byId(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string): Promise<TransactionResponse> {
    return this.service.byId(user.barbershopId, id);
  }

  @Post()
  open(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: OpenTransactionDto,
  ): Promise<TransactionResponse> {
    return this.service.open(user.barbershopId, dto);
  }

  @Post(':id/items')
  addItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: AddItemDto,
  ): Promise<TransactionResponse> {
    return this.service.addItem(user.barbershopId, id, dto);
  }

  @Delete(':id/items/:itemId')
  removeItem(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Param('itemId') itemId: string,
  ): Promise<TransactionResponse> {
    return this.service.removeItem(user.barbershopId, id, itemId);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateTransactionDto,
  ): Promise<TransactionResponse> {
    return this.service.update(user.barbershopId, id, dto);
  }

  @Post(':id/payment')
  pay(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: RegisterPaymentDto,
  ): Promise<TransactionResponse> {
    return this.service.registerPayment(user.barbershopId, id, dto);
  }

  @Patch(':id/cancel')
  cancel(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<TransactionResponse> {
    return this.service.cancel(user.barbershopId, id);
  }
}
