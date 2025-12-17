import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  Max,
  Min,
} from 'class-validator';
import { PaymentPlanStatus } from '../types/payment-plan-status.catalog';
import { ApiProperty } from '@nestjs/swagger';
import { IsGreaterThan } from '../../common/validators/is-greater-than.validator';
import { Installment } from './installment.dto';

export class PaymentPlan {
  @ApiProperty()
  @IsInt()
  @Min(1)
  id: number;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @IsGreaterThan('downPayment', {
    message: 'totalAmount must be greater than downPayment',
  })
  totalAmount: number;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  downPayment: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(24)
  installmentsCount: number;

  @ApiProperty({ enum: PaymentPlanStatus, enumName: 'PaymentPlanStatus' })
  @IsEnum(PaymentPlanStatus)
  status: PaymentPlanStatus;

  @ApiProperty()
  installments?: Array<Installment>;

  @ApiProperty()
  @IsDateString()
  createdAt: Date;
}
