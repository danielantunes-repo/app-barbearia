import { Module } from '@nestjs/common';

import { CashRegisterController } from './presentation/cash-register.controller';
import { CashRegisterService } from './application/cash-register.service';

@Module({
  controllers: [CashRegisterController],
  providers: [CashRegisterService],
})
export class CashRegisterModule {}
