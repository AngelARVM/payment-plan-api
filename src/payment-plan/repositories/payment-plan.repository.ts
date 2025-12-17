import { Injectable } from '@nestjs/common';
import { PaymentPlan } from '../dtos/payment-plan.dto';
import { CreatePlanInput } from '../dtos/create-plan.input';
import { PaymentPlanStatus } from '../types/payment-plan-status.catalog';
@Injectable()
export class PaymentPlanRepository {
  private nextId = 1;
  private plans = new Map<number, PaymentPlan>();
  constructor() {}

  async save(input: CreatePlanInput): Promise<PaymentPlan> {
    const id = this.nextId++;
    const newPlan = {
      id,
      ...input,
      createdAt: new Date(),
      status: PaymentPlanStatus.ACTIVE,
    };
    this.plans.set(id, newPlan);

    return this.plans.get(id);
  }

  async findAll(): Promise<Array<PaymentPlan>> {
    return Array.from(this.plans.values());
  }

  async findById(id: number): Promise<PaymentPlan> {
    return this.plans.get(id);
  }

  async update(plan: PaymentPlan): Promise<PaymentPlan> {
    this.plans.set(plan.id, plan);
    return plan;
  }
}
