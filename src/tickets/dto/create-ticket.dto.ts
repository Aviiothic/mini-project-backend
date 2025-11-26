import {
  IsNotEmpty,
  IsString,
  MinLength,
  MaxLength,
  IsEnum,
  IsDateString,
  IsNumber
} from 'class-validator';
import { TicketStatusType } from '../entities/ticket.entity';

export class CreateTicketDto {

  @IsNumber()
  @IsNotEmpty({ message: 'clientId is required' })
  clientId: number;  // FK to client owning the ticket

  @IsString()
  @IsNotEmpty({ message: 'Issue type is required' })
  @MaxLength(100, { message: 'Issue type can be max 100 characters' })
  issueType: string;

  @IsString()
  @IsNotEmpty({ message: 'Description is required' })
  @MinLength(10, { message: 'Description must be at least 10 characters long' })
  @MaxLength(1000, { message: 'Description can be max 1000 characters' })
  description: string;

  @IsDateString({}, { message: 'Logged date must be a valid date string' })
  loggedDate: Date;

  @IsEnum(TicketStatusType, { message: 'Status must be either Open or Resolved' })
  status: TicketStatusType;
}
