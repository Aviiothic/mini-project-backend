import { Client } from "src/clients/entities/client.entity";
import { Check, Column, Entity, ManyToOne, PrimaryGeneratedColumn, JoinColumn } from "typeorm";

export enum TicketStatusType {
  Open = "Open",
  Resolved = "Resolved",
}

// DB constraint to enforce enum values
@Check(`"status" IN ('Open','Resolved')`)
@Entity()
export class Ticket {
  @PrimaryGeneratedColumn()
  ticketId: number;

  /**
   * 🔹 Many-to-One with Client
   * - Foreign key 'clientId' stored in this table
   * - `onDelete: CASCADE` ensures client deletion removes tickets
   */
  @ManyToOne(() => Client, client => client.tickets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'clientId' })
  client: Client;

  @Column({ type: "varchar2", length: 100 })
  issueType: string;

  @Column({ type: "varchar2", length: 1000 })
  description: string;

  @Column({ type: "date" })
  loggedDate: Date;

  @Column({ type: "varchar2", length: 8 })
  status: TicketStatusType;
}
