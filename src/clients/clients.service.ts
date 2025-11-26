import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Client } from './entities/client.entity';
import { Repository } from 'typeorm';
import { Plan } from 'src/plans/entities/plan.entity';

@Injectable()
export class ClientsService {
  constructor(
    @InjectRepository(Client) private clientsRepository: Repository<Client>,
    @InjectRepository(Plan) private plansRepository: Repository<Plan>,
  ) {}

  async create(dto: CreateClientDto): Promise<Client> {
    const existing = await this.clientsRepository.findOne({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Client with this email already exists');
    }

    /**
 * We first check if email already exists to give a user-friendly error.
 * But DB uniqueness constraint is still the real guard due to race conditions.
 * Therefore, always keep the UNIQUE constraint and catch DB errors.
 */


    try {
      const plan = await this.plansRepository.findOneBy({ planId: dto.planId });
      if (!plan) throw new NotFoundException(`Plan with id ${dto.planId} not found`);

      const client = new Client();
      client.name = dto.name;
      client.type = dto.type;
      client.email = dto.email;
      client.contact = dto.contact;
      if ((dto as any).status) client.status = (dto as any).status;
      client.plan = plan;

      return await this.clientsRepository.save(client);
    } catch (err: any) {
      if (
        err.code === '23505' || // PostgreSQL
        err.errno === 1062 || // MySQL/MariaDB
        err.code === 'ORA-00001' // Oracle
      ) {
        throw new ConflictException('Email must be unique');
      }

      throw err;
    }

      /*catch (err: any) {
          if (err.message?.includes('email')) {
          throw new ConflictException('Email already exists');
        }
      throw err;
      }
      Pros: Works across DBs
      Cons: Slightly noisy due to message parsing
      */
  }

  async findAll(): Promise<Client[]> {
    //we are returning a promise of array of clients
    return this.clientsRepository.find({
  relations: ['plan', 'tickets'],
});

  }

  async findOne(id: number): Promise<Client> {
  const client = await this.clientsRepository.findOne({
    where: { clientId: id },
    relations: ['plan', 'tickets'],
  });

  if (!client) {
    throw new NotFoundException(`Client with id ${id} not found`);
  }

  return client;
}


  async update(id: number, updateClientDto: UpdateClientDto): Promise<Client> {
    const client = await this.clientsRepository.findOne({
      where: { clientId: id },
      relations: ['plan', 'tickets'],
    });
    if (!client) throw new NotFoundException(`Client with id ${id} not found`);

    // If caller wants to change plan, resolve it and attach
    if ((updateClientDto as any).planId) {
      const plan = await this.plansRepository.findOneBy({ planId: (updateClientDto as any).planId });
      if (!plan) throw new NotFoundException(`Plan with id ${(updateClientDto as any).planId} not found`);
      client.plan = plan;
      // remove planId from DTO before merge to avoid unknown property merging
      delete (updateClientDto as any).planId;
    }

    const updated = this.clientsRepository.merge(client, updateClientDto as any);
    return await this.clientsRepository.save(updated);
  }

  async remove(id: number): Promise<string> {
    const client = await this.clientsRepository.findOneBy({ clientId: id });
    if (!client) {
      throw new NotFoundException('Client not found');
    }

    await this.clientsRepository.remove(client);
    return `Client with id ${id} has been removed`;
  }
}
