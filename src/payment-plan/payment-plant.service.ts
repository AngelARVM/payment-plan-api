import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentPlanRepository } from './repositories/payment-plan.repository';
import { CreatePlanInput } from './dtos/create-plan.input';
import { PaymentPlan } from './dtos/payment-plan.dto';
import { Installment } from './dtos/installment.dto';
import { PaymentPlanStatus } from './types/payment-plan-status.catalog';

@Injectable()
export class PaymentPlanService {
  constructor(private readonly repo: PaymentPlanRepository) {}

  async create(input: CreatePlanInput) {
    const { totalAmount, downPayment, installmentsCount } = input;

    const installments = this.generateInstallments(
      totalAmount - downPayment,
      installmentsCount,
    );
    const newPlanInput = { ...input, installments };
    const newPlan = await this.repo.save(newPlanInput);

    return newPlan;
  }

  async findAll() {
    return this.repo.findAll();
  }

  async findById(id: number): Promise<PaymentPlan> {
    const plan = await this.repo.findById(id);
    if (!plan) {
      throw new NotFoundException(`Payment plan ${id} not found`);
    }
    return plan;
  }

  private generateInstallments(
    financedAmount: number,
    installmentsCount: number,
  ): Array<Installment> {
    const installments: Array<Installment> = [];
    const financedCents = Math.round(financedAmount * 100);
    const baseAmountCents = Math.floor(financedCents / installmentsCount);
    const remainderCents = financedCents - baseAmountCents * installmentsCount;

    for (let i = 1; i <= installmentsCount; i++) {
      let amountCents = baseAmountCents;
      if (i === installmentsCount) {
        amountCents += remainderCents;
      }
      const amount = amountCents / 100;

      installments.push({
        number: i,
        amount,
        paid: false,
        paidAt: null,
      });
    }

    return installments;
  }

  async payInstallment(
    planIdParam: number | string,
    installmentNumberParam: number | string,
  ) {
    const planId = Number(planIdParam);
    const installmentNumber = Number(installmentNumberParam);

    const plan = await this.repo.findById(planId);
    if (!plan) {
      throw new NotFoundException(`Payment plan ${planId} not found`);
    }

    const installment: Installment = plan.installments?.find(
      (i) => i.number === installmentNumber,
    );
    if (!installment) {
      throw new NotFoundException(
        `Installment ${installmentNumber} not found for plan ${planId}`,
      );
    }

    if (installment?.paid) {
      throw new ConflictException(
        `Installment ${installmentNumber} for plan ${planId} is already paid.`,
      );
    }

    if (installmentNumber > 1) {
      const previous = plan.installments.find(
        (i) => i.number === installmentNumber - 1,
      );
      if (!previous) {
        throw new ConflictException(`Previous installment is missing`);
      }

      if (!previous.paid) {
        throw new ConflictException(
          `Installment ${installmentNumber - 1} must be paid first`,
        );
      }
    }

    installment.paid = true;
    installment.paidAt = new Date();

    const allPaid = plan.installments.every((i) => i.paid);
    if (allPaid) {
      plan.status = PaymentPlanStatus.COMPLETED;
    } else {
      plan.status = PaymentPlanStatus.ACTIVE;
    }

    await this.repo.update(plan);
    return plan;
  }
}
