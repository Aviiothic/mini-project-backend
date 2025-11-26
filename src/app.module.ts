import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { databaseConfig, DatabaseConfig } from './config';

import { Plan } from './plans/entities/plan.entity';
import { Client } from './clients/entities/client.entity';
import { Ticket } from './tickets/entities/ticket.entity';

import { PlansModule } from './plans/plans.module';
import { ClientsModule } from './clients/clients.module';
import { TicketsModule } from './tickets/tickets.module';

import { ClientsController } from './clients/clients.controller';
import { TicketsController } from './tickets/tickets.controller';
import { PlansController } from './plans/plans.controller';

import { ClientsService } from './clients/clients.service';
import { PlansService } from './plans/plans.service';
import { TicketsService } from './tickets/tickets.service';


@Module({
  imports: [
    TicketsModule,
    ClientsModule,
    PlansModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
      envFilePath: ['.env'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const db = config.get<DatabaseConfig>('database');
        if (!db) {
          throw new Error('Database configuration not found');
        }
        return {
          type: db.type as any,
          host: db.host,
          port: db.port,
          username: db.username,
          password: db.password,
          serviceName: db.serviceName,
          entities: [Plan, Client, Ticket],
          synchronize: db.synchronize,
          //autoLoadEntities: true, --> we can use this instead of entities array
          //it auto loads all entities from all modules , 
          //and we don't have to specify them here in entities array
        };
      },
    }),
    //AuthModule,
  ],
  controllers : [ClientsController, TicketsController, PlansController],
  providers : [ClientsService, PlansService, TicketsService]
})
export class AppModule {}