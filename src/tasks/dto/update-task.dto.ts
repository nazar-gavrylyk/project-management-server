import { EnumTaskPriority, EnumTaskStatus } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateTaskDto {
  @IsString()
  id: string;

  @IsString()
  projectId: string;

  @IsString()
  @MinLength(2, { message: 'The title must contains at least 2 characters' })
  @MaxLength(25, { message: 'The title is too long' })
  @IsOptional()
  title?: string;

  // Validate against the enums so an invalid value is a 400 instead of
  // reaching Prisma and failing as a 500.
  @IsEnum(EnumTaskPriority)
  @IsOptional()
  priority?: EnumTaskPriority;

  @IsEnum(EnumTaskStatus)
  @IsOptional()
  status?: EnumTaskStatus;

  @IsString()
  @IsOptional()
  dueDate?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isCompleted?: boolean;
}
