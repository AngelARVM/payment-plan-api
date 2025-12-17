import { OmitType } from '@nestjs/swagger';
import { PaymentPlan } from './payment-plan.dto';

export class CreatePlanInput extends OmitType(PaymentPlan, [
  'createdAt',
  'id',
  'installments',
  'status',
]) {}
