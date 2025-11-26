import { Test, TestingModule } from '@nestjs/testing';
import { ClientsService } from './clients.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Client } from './entities/client.entity';
import { Plan } from 'src/plans/entities/plan.entity';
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

describe('ClientsService', () => {
  let service: ClientsService;
  let clientRepo: MockRepo<Client>;
  let planRepo: MockRepo<Plan>;

  beforeEach(async () => {
    clientRepo = createMockRepo<Client>();
    planRepo = createMockRepo<Plan>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientsService,
        { provide: getRepositoryToken(Client), useValue: clientRepo },
        { provide: getRepositoryToken(Plan), useValue: planRepo },
      ],
    }).compile();

    service = module.get<ClientsService>(ClientsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('creates a client when plan exists and email is unique', async () => {
      (clientRepo.findOne as jest.Mock).mockResolvedValue(undefined);
      (planRepo.findOneBy as jest.Mock).mockResolvedValue({ planId: 1 } as Plan);
      (clientRepo.save as jest.Mock).mockImplementation(async (x) => ({ ...x, clientId: 1 }));

      const dto: any = {
        name: 'Test',
        type: 'Individual',
        email: 'a@b.com',
        contact: '1234567890',
        planId: 1,
      };

      const result = await service.create(dto);
      expect(planRepo.findOneBy).toHaveBeenCalledWith({ planId: 1 });
      expect(clientRepo.save).toHaveBeenCalled();
      expect((result as any).clientId).toBe(1);
    });

    it('throws ConflictException when email exists', async () => {
      (clientRepo.findOne as jest.Mock).mockResolvedValue({ email: 'a@b.com' } as any);
      await expect(
        service.create({ name: 'x', type: 'Individual', email: 'a@b.com', contact: '123', planId: 1 } as any),
      ).rejects.toThrow(ConflictException);
    });

    it('throws NotFoundException when plan not found', async () => {
      (clientRepo.findOne as jest.Mock).mockResolvedValue(undefined);
      (planRepo.findOneBy as jest.Mock).mockResolvedValue(undefined);

      await expect(
        service.create({ name: 'x', type: 'Individual', email: 'x@x.com', contact: '123', planId: 999 } as any),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('returns array of clients', async () => {
      (clientRepo.find as jest.Mock).mockResolvedValue([{ clientId: 1 }] as any);
      const res = await service.findAll();
      expect(res).toHaveLength(1);
      expect(clientRepo.find).toHaveBeenCalledWith({ relations: ['plan', 'tickets'] });
    });
  });

  describe('update', () => {
    it('updates client and changes plan when planId provided', async () => {
      const existingClient: any = { clientId: 1, name: 'A', plan: { planId: 1 } };
      (clientRepo.findOne as jest.Mock).mockResolvedValue(existingClient);
      (planRepo.findOneBy as jest.Mock).mockResolvedValue({ planId: 2 } as any);
      (clientRepo.merge as jest.Mock).mockImplementation((a, b) => ({ ...a, ...b }));
      (clientRepo.save as jest.Mock).mockResolvedValue({ ...existingClient, plan: { planId: 2 } });

      const res = await service.update(1, { name: 'Updated', planId: 2 } as any);
      expect(planRepo.findOneBy).toHaveBeenCalledWith({ planId: 2 });
      expect(clientRepo.save).toHaveBeenCalled();
      expect((res as any).plan.planId).toBe(2);
    });

    it('throws NotFoundException when client not found', async () => {
      (clientRepo.findOne as jest.Mock).mockResolvedValue(undefined);
      await expect(service.update(1, { name: 'x' } as any)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('removes client when exists', async () => {
      (clientRepo.findOneBy as jest.Mock).mockResolvedValue({ clientId: 1 } as any);
      (clientRepo.remove as jest.Mock).mockResolvedValue(undefined);
      const res = await service.remove(1);
      expect(clientRepo.remove).toHaveBeenCalled();
      expect(res).toContain('has been removed');
    });

    it('throws NotFoundException when client not exists', async () => {
      (clientRepo.findOneBy as jest.Mock).mockResolvedValue(undefined);
      await expect(service.remove(1)).rejects.toThrow(NotFoundException);
    });
  });
});
