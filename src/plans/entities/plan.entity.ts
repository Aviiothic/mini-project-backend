import { Client } from "src/clients/entities/client.entity";
import { Check, Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";

export enum PlanStatusType {
  Active = "Active",
  Expired = "Expired",
}

// Restrict allowed values in DB
@Check(`"status" IN ('Active','Expired')`)
@Entity()
export class Plan {
  @PrimaryGeneratedColumn()
  planId: number;

  @Column({ type: "varchar2", length: 100 })
  planName: string;

  @Column({ type: "date" })
  startDate: Date;

  @Column({ type: "date" })
  endDate: Date;

  @Column({ type: "varchar2", length: 8 })
  status: PlanStatusType;

  /**
   * 🔹 Many-to-Many with Client
   * - The join table is defined on Client side
   */
  @OneToMany(() => Client, client => client.plan)
  clients: Client[];
}
