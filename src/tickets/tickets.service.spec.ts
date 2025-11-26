import { Test, TestingModule } from '@nestjs/testing';
import { TicketsService } from './tickets.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity';
import { Client } from 'src/clients/entities/client.entity';
import { ObjectLiteral, Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';

type MockRepo<T extends ObjectLiteral = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;
const createMockRepo = <T extends ObjectLiteral = any>(): MockRepo<T> => ({
  findOne: jest.fn(),
  findOneBy: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  merge: jest.fn(),
  remove: jest.fn(),
});

describe('TicketsService', () => {
  let service: TicketsService;
  let ticketRepo: MockRepo<Ticket>;
  let clientRepo: MockRepo<Client>;

  beforeEach(async () => {
    ticketRepo = createMockRepo<Ticket>();
    clientRepo = createMockRepo<Client>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        { provide: getRepositoryToken(Ticket), useValue: ticketRepo },
        { provide: getRepositoryToken(Client), useValue: clientRepo },
      ],
    }).compile();

    service = module.get<TicketsService>(TicketsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates ticket when client exists', async () => {
    (clientRepo.findOne as jest.Mock).mockResolvedValue({ clientId: 1 } as any);
    (ticketRepo.create as jest.Mock).mockImplementation((dto) => dto as any);
    (ticketRepo.save as jest.Mock).mockImplementation(async (t) => ({ ...t, ticketId: 1 }));

    const dto: any = { title: 'T', description: 'D', clientId: 1 };
    const res = await service.create(dto);
    expect(clientRepo.findOne).toHaveBeenCalledWith({ where: { clientId: 1 } });
    expect(ticketRepo.save).toHaveBeenCalled();
    expect((res as any).ticketId).toBe(1);
  });

  it('throws NotFoundException when client missing on create', async () => {
    (clientRepo.findOne as jest.Mock).mockResolvedValue(undefined);
    await expect(service.create({ clientId: 999 } as any)).rejects.toThrow(NotFoundException);
  });
});
