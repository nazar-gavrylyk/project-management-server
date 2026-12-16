import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CreateSubTaskDto } from './create-sub_task.dto';

export class UpdateSubTaskDto extends PartialType(CreateSubTaskDto) {
  // id/taskId are required by the service, so they must not be optional
  // here; previously a request without them passed validation and then
  // queried with `undefined`.
  @IsString()
  @IsNotEmpty()
  id: string;

  @IsString()
  @IsNotEmpty()
  taskId: string;

  @IsBoolean()
  @IsOptional()
  isCompleted?: boolean;

  @IsString()
  @MinLength(3, { message: 'Title must contains at least 3 characters' })
  @MaxLength(30, { message: 'Title is too long' })
  @IsOptional()
  title?: string;
}
