import { Module } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { ClientsController } from './clients.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Client } from './entities/client.entity';
import { Plan } from 'src/plans/entities/plan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Client, Plan]), // <-- include Plan so ClientsService can inject its repository
  ],
  controllers: [ClientsController],
  providers: [ClientsService],
})
export class ClientsModule {}
