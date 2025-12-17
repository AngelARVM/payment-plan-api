import { Module } from '@nestjs/common';
import { PaymentPlanService } from './payment-plant.service';
import { PaymentPlanRepository } from './repositories/payment-plan.repository';
import { PaymentPlanController } from './payment-plan.controller';

@Module({
  imports: [],
  providers: [PaymentPlanService, PaymentPlanRepository],
  controllers: [PaymentPlanController],
})
export class PaymentPlanModule {}
