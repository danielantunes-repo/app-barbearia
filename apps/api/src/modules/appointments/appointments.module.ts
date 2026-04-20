import { Module } from '@nestjs/common';

import { AppointmentsController } from './presentation/appointments.controller';
import { AppointmentsService } from './application/appointments.service';
import { AvailabilityService } from './application/availability.service';

@Module({
  controllers: [AppointmentsController],
  providers: [AppointmentsService, AvailabilityService],
  exports: [AppointmentsService],
})
export class AppointmentsModule {}
