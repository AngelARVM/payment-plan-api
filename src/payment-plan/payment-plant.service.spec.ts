import { ConflictException, NotFoundException } from '@nestjs/common';
import { PaymentPlanService } from './payment-plant.service';
import { PaymentPlanRepository } from './repositories/payment-plan.repository';
import { PaymentPlanStatus } from './types/payment-plan-status.catalog';
import { CreatePlanInput } from './dtos/create-plan.input';
import { PaymentPlan } from './dtos/payment-plan.dto';

const buildPlan = (): PaymentPlan => ({
  id: 1,
  totalAmount: 100,
  downPayment: 10,
  installmentsCount: 2,
  installments: [
    { number: 1, amount: 45, paid: false, paidAt: null },
    { number: 2, amount: 45, paid: false, paidAt: null },
  ],
  status: PaymentPlanStatus.ACTIVE,
  createdAt: new Date(),
});

describe('PaymentPlanService', () => {
  let service: PaymentPlanService;
  let repo: jest.Mocked<PaymentPlanRepository>;

  beforeEach(() => {
    repo = {
      save: jest.fn(),
      findAll: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
    } as unknown as jest.Mocked<PaymentPlanRepository>;

    service = new PaymentPlanService(repo);
  });

  describe('create', () => {
    it('generates installments with the remainder in the last one', async () => {
      const input: CreatePlanInput = {
        totalAmount: 100,
        downPayment: 30,
        installmentsCount: 6,
      };

      repo.save.mockImplementation(
        async (data) =>
          ({
            id: 1,
            ...data,
            status: PaymentPlanStatus.ACTIVE,
            createdAt: new Date(),
          }) as PaymentPlan,
      );

      await service.create(input);

      expect(repo.save).toHaveBeenCalled();
      const savedPlan = repo.save.mock.calls[0][0] as PaymentPlan;

      expect(savedPlan.installments).toHaveLength(6);
      expect(savedPlan.installments?.[5].amount).toBeCloseTo(11.7);
      savedPlan.installments?.slice(0, 5).forEach((inst) => {
        expect(inst.amount).toBeCloseTo(11.66);
      });
    });
  });

  describe('findAll', () => {
    it('returns every plan from the repository', async () => {
      const plans = [buildPlan(), { ...buildPlan(), id: 2 }];
      repo.findAll.mockResolvedValue(plans as unknown as PaymentPlan[]);

      const result = await service.findAll();

      expect(repo.findAll).toHaveBeenCalledTimes(1);
      expect(result).toBe(plans as unknown as PaymentPlan[]);
    });
  });

  describe('findById', () => {
    it('returns the plan when it exists', async () => {
      const plan = buildPlan();
      repo.findById.mockResolvedValue(plan);

      const result = await service.findById(plan.id);

      expect(repo.findById).toHaveBeenCalledWith(plan.id);
      expect(result).toBe(plan);
    });

    it('throws NotFoundException when the plan does not exist', async () => {
      repo.findById.mockResolvedValue(undefined);

      await expect(service.findById(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('payInstallment', () => {
    it('marks the installment as paid and updates the plan', async () => {
      const plan = buildPlan();
      repo.findById.mockResolvedValue(plan);
      repo.update.mockResolvedValue(plan);

      const result = await service.payInstallment(plan.id, 1);

      expect(result.installments?.[0].paid).toBe(true);
      expect(result.installments?.[0].paidAt).toBeInstanceOf(Date);
      expect(repo.update).toHaveBeenCalledWith(plan);
    });

    it('prevents paying an installment if the previous one is pending', async () => {
      const plan = buildPlan();
      repo.findById.mockResolvedValue(plan);

      await expect(service.payInstallment(plan.id, 2)).rejects.toThrow(
        ConflictException,
      );
      expect(repo.update).not.toHaveBeenCalled();
    });

    it('throws an error when trying to pay installment N if N-1 is unpaid', async () => {
      const plan = buildPlan();
      plan.installments[0].paid = false;
      repo.findById.mockResolvedValue(plan);

      await expect(service.payInstallment(plan.id, 2)).rejects.toThrow(
        ConflictException,
      );
      expect(plan.installments[1].paid).toBe(false);
    });
  });
});
