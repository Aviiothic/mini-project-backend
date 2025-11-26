import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsDateString,
  IsEnum,
  IsOptional,
  IsArray,
  ArrayNotEmpty,
  ArrayMinSize,
  IsInt,
} from 'class-validator';
import { PlanStatusType } from "../entities/plan.entity";

export class CreatePlanDto {

  @IsNotEmpty({ message: 'Plan name is required' })
  @IsString()
  @MaxLength(100, { message: 'Plan name can be max 100 characters long' })
  planName: string;

  @IsNotEmpty({ message: 'Start date is required' })
  @IsDateString({}, { message: 'Start date must be a valid ISO date string' })
  startDate: Date;

  @IsNotEmpty({ message: 'End date is required' })
  @IsDateString({}, { message: 'End date must be a valid ISO date string' })
  endDate: Date;

  @IsEnum(PlanStatusType, {
    message: 'Status must be either Active or Expired',
  })
  status: PlanStatusType;

  /**
   * Optional: Initial client assignment
   * If provided → must be an array of integers with at least one value.
   */
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  clientIds?: number[];
}

/*
📌 Why allow clientIds?
If you want an API like: Create Plan & assign to clients initially

Example request:

{
  "planName": "Gold Cover",
  "startDate": "2025-01-01",
  "endDate": "2026-01-01",
  "status": "Active",
  "clientIds": [1, 2, 3]
}


If not needed now → remove that part & keep it as simple independent Plan creation.
*/