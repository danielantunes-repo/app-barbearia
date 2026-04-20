import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { BarbersController } from './presentation/barbers.controller';
import { BarbersService } from './application/barbers.service';

@Module({
  imports: [AuthModule],
  controllers: [BarbersController],
  providers: [BarbersService],
  exports: [BarbersService],
})
export class BarbersModule {}
