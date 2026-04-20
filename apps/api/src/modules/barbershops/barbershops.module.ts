import { Module } from '@nestjs/common';

import { BarbershopsController } from './presentation/barbershops.controller';
import { BarbershopsService } from './application/barbershops.service';

@Module({
  controllers: [BarbershopsController],
  providers: [BarbershopsService],
  exports: [BarbershopsService],
})
export class BarbershopsModule {}
