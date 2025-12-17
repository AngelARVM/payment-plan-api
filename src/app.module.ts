import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PaymentPlanModule } from './payment-plan/payment-plan.module';

@Module({
  imports: [PaymentPlanModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
