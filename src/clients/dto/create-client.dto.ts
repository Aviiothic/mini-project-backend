import {
  IsEmail,
  IsNotEmpty,
  MinLength,
  MaxLength,
  IsEnum,
  IsOptional,
  IsInt,
  IsPositive,
} from "class-validator";
import { ClientType, ClientStatusType } from "../entities/client.entity";

export class CreateClientDto {

  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(3, { message: 'Name must be at least 3 characters long' })
  @MaxLength(100, { message: 'Name can be at most 100 characters long' })
  name: string;

  @IsEnum(ClientType, { message: 'Type must be Employer or Individual' })
  type: ClientType;

  @IsEmail({}, { message: 'Enter a valid email address' })
  email: string;

  @IsNotEmpty({ message: 'Contact is required' })
  @MinLength(10, { message: 'Contact must be at least 10 digits' })
  @MaxLength(20, { message: 'Contact can be at most 20 digits' })
  contact: string;

  @IsOptional() // Because DB default = Active
  @IsEnum(ClientStatusType, { message: 'Status must be Active or Inactive' })
  status?: ClientStatusType;

  @IsInt({ message: 'planId must be an integer' })
  @IsPositive({ message: 'planId must be a positive integer' })
  planId: number;
}
