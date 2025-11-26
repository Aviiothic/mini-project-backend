import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';

import { Ticket } from './entities/ticket.entity';
import { Client } from 'src/clients/entities/client.entity';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private readonly ticketRepo: Repository<Ticket>,

    @InjectRepository(Client)
    private readonly clientRepo: Repository<Client>,
  ) {}

  async create(dto: CreateTicketDto): Promise<Ticket> {
    // Validate client existence
    const client = await this.clientRepo.findOne({
      where: { clientId: dto.clientId },
    });

    if (!client) {
      throw new NotFoundException(`Client with id ${dto.clientId} not found`);
    }

    const ticket = this.ticketRepo.create({
      ...dto,
      client,
    });

    return await this.ticketRepo.save(ticket);
  }

  async findAll(): Promise<Ticket[]> {
    return this.ticketRepo.find({
      relations: ['client'], // Load client info
    });
  }

  async findOne(id: number): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({
      where: { ticketId: id },
      relations: ['client'],
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with id ${id} not found`);
    }

    return ticket;
  }

  async update(id: number, dto: UpdateTicketDto): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({
      where: { ticketId: id },
      relations: ['client'],
    });

    if (!ticket) {
      throw new NotFoundException(`Ticket with id ${id} not found`);
    }

    // Check if updating client reference
    if (dto.clientId) {
      const newClient = await this.clientRepo.findOne({
        where: { clientId: dto.clientId },
      });

      if (!newClient) {
        throw new NotFoundException(`Client with id ${dto.clientId} not found`);
      }

      ticket.client = newClient;
    }

    const updatedTicket = this.ticketRepo.merge(ticket, dto);
    return await this.ticketRepo.save(updatedTicket);
  }

  async remove(id: number): Promise<void> {
    const ticket = await this.ticketRepo.findOneBy({ ticketId: id });

    if (!ticket) {
      throw new NotFoundException(`Ticket with id ${id} not found`);
    }

    await this.ticketRepo.remove(ticket);
  }
}
