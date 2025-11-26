import { Test, TestingModule } from '@nestjs/testing';
import { PlansService } from './plans.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Plan } from './entities/plan.entity';
import { ObjectLiteral, Repository } from 'typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';

type MockRepo<T extends ObjectLiteral = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;
const createMockRepo = <T extends ObjectLiteral = any>(): MockRepo<T> => ({
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  find: jest.fn(),
  save: jest.fn(),
  create: jest.fn(),
  merge: jest.fn(),
  remove: jest.fn(),
});

describe('PlansService', () => {
  let service: PlansService;
  let planRepo: MockRepo<Plan>;

  beforeEach(async () => {
    planRepo = createMockRepo<Plan>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlansService,
        { provide: getRepositoryToken(Plan), useValue: planRepo },
      ],
    }).compile();

    service = module.get<PlansService>(PlansService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('creates plan when name unique', async () => {
      (planRepo.findOne as jest.Mock).mockResolvedValue(undefined);
      (planRepo.save as jest.Mock).mockImplementation(async (x) => ({ ...x, planId: 1 }));

      const dto: any = { planName: 'P1', startDate: new Date(), endDate: new Date(), status: 'Active' };
      const res = await service.create(dto);
      expect(planRepo.save).toHaveBeenCalled();
      expect((res as any).planId).toBe(1);
    });

    it('throws ConflictException when name exists', async () => {
      (planRepo.findOne as jest.Mock).mockResolvedValue({ planName: 'P1' } as any);
      await expect(service.create({ planName: 'P1' } as any)).rejects.toThrow(ConflictException);
    });
  });

  describe('findOne', () => {
    it('returns plan when exists', async () => {
      (planRepo.findOne as jest.Mock).mockResolvedValue({ planId: 1 } as any);
      const res = await service.findOne(1);
      expect(res).toBeDefined();
    });

    it('throws NotFoundException when not exists', async () => {
      (planRepo.findOne as jest.Mock).mockResolvedValue(undefined);
      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('removes plan when exists', async () => {
      (planRepo.findOneBy as jest.Mock).mockResolvedValue({ planId: 1 } as any);
      (planRepo.remove as jest.Mock).mockResolvedValue(undefined);
      const res = await service.remove(1);
      expect(planRepo.remove).toHaveBeenCalled();
      expect(res).toContain('has been removed');
    });

    it('throws NotFoundException when plan not exist', async () => {
      (planRepo.findOneBy as jest.Mock).mockResolvedValue(undefined);
      await expect(service.remove(1)).rejects.toThrow(NotFoundException);
    });
  });
});
