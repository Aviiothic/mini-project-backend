import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Plan } from './entities/plan.entity';
import { Repository } from 'typeorm';

@Injectable()
export class PlansService {
  constructor(@InjectRepository(Plan) 
  private readonly plansRepository: Repository<Plan>) {}

  async create(dto: CreatePlanDto): Promise<Plan> {
    const existing = await this.plansRepository.findOne({
      where: { planName: dto.planName },
    });

    if (existing) {
      throw new ConflictException('Plan with this name already exists');
    }

    try {
      const plan = this.plansRepository.create(dto);
      return await this.plansRepository.save(plan);
    } catch (err: any) {
      if (
        err.code === '23505' || // PostgreSQL
        err.errno === 1062 || // MySQL/MariaDB
        err.code === 'ORA-00001' // Oracle
      ) {
        throw new ConflictException('Plan name must be unique');
      }
      throw err;
    }
  }

  async findAll(): Promise<Plan[]> {
    return this.plansRepository.find({
      relations: ['clients'], // load many-to-many relation
    });
  }

  async findOne(id: number): Promise<Plan> {
    const plan = await this.plansRepository.findOne({
      where: { planId: id },
      relations: ['clients'],
    });

    if (!plan) {
      throw new NotFoundException(`Plan with id ${id} not found`);
    }

    return plan;
  }

  async update(id: number, dto: UpdatePlanDto): Promise<Plan> {
    const plan = await this.plansRepository.findOneBy({ planId: id });

    if (!plan) {
      throw new NotFoundException(`Plan with id ${id} not found`);
    }

    const updated = this.plansRepository.merge(plan, dto);
    return await this.plansRepository.save(updated);
  }

  async remove(id: number): Promise<string> {
    const plan = await this.plansRepository.findOneBy({ planId: id });

    if (!plan) {
      throw new NotFoundException(`Plan with id ${id} not found`);
    }

    await this.plansRepository.remove(plan);

    return `Plan with id ${id} has been removed`;
  }
}
/**
 * remove() vs delete()
 * 
 * remove():
 *  - Loads entity before deleting (2 DB calls)
 *  - Triggers cascade + hooks (@BeforeRemove)
 *  - Safe for user operations
 * 
 * delete():
 *  - Direct delete query (1 DB call)
 *  - No hooks, no validation, no 404 check
 *  - Good for bulk deletes only
 */
/**
 * We load the entity first, so remove() will not fetch it again.
 * Total DB calls: 1 select + 1 delete.
 * This approach ensures safe deletion with hooks and 404 handling.
 */
