import { Plan } from "src/plans/entities/plan.entity";
import { Ticket } from "src/tickets/entities/ticket.entity";
import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from "typeorm";

export enum ClientType {
  Employer = "Employer",
  Individual = "Individual",
}

export enum ClientStatusType {
  Active = "Active",
  Inactive = "Inactive",
}

// CHECK constraints ensure only allowed enum values are stored in DB
@Check(`"type" IN ('Employer','Individual')`)
@Check(`"status" IN ('Active','Inactive')`)
@Entity()
export class Client {
  @PrimaryGeneratedColumn()
  clientId: number;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'enum', enum: ClientType })
  type: ClientType;

  @Column({ length: 100, unique: true })
  email: string;

  @Column({ length: 20 })
  contact: string;

  @Column({
    type: 'enum',
    enum: ClientStatusType,
    default: ClientStatusType.Active,
  })
  status: ClientStatusType;

  /**
   * 🔹 Many-to-One with Plan
   * - A client belongs to a single plan
   * - The foreign key `planId` is stored on the `client` table
   */
  @ManyToOne(() => Plan, plan => plan.clients, { nullable: false })
  @JoinColumn({ name: 'planId', referencedColumnName: 'planId' })
  plan: Plan;

  /**
   * 🔹 One-to-Many with Ticket
   * - A client can raise many tickets
   */
  @OneToMany(() => Ticket, ticket => ticket.client)
  tickets: Ticket[];
}
