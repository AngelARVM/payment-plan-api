import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { PaymentPlanService } from './payment-plant.service';
import { CreatePlanInput } from './dtos/create-plan.input';
import { ApiBody, ApiParam } from '@nestjs/swagger';

@Controller('payment-plans')
export class PaymentPlanController {
  constructor(private readonly paymentPlanService: PaymentPlanService) {}

  @ApiBody({ type: CreatePlanInput })
  @Post()
  async createPlan(@Body() input: CreatePlanInput) {
    return this.paymentPlanService.create(input);
  }

  @Get()
  async findAll() {
    return this.paymentPlanService.findAll();
  }

  @Get(':id')
  @ApiParam({ name: 'id' })
  async findById(@Param('id') id: number) {
    return this.paymentPlanService.findById(id);
  }

  @Post(':id/installments/:number/pay')
  @ApiParam({ name: 'id' })
  @ApiParam({ name: 'number' })
  async payInstallment(
    @Param('id', ParseIntPipe) id: number,
    @Param('number', ParseIntPipe) number: number,
  ) {
    return this.paymentPlanService.payInstallment(id, number);
  }
}
