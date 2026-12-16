import { PartialType } from '@nestjs/mapped-types';
import { CreateProjectDto } from './create-project.dto';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateProjectDto extends PartialType(CreateProjectDto) {
  @IsString()
  @MinLength(3, { message: 'The name must contains at least 3 characters' })
  @MaxLength(35, { message: 'The name is too long' })
  @IsOptional()
  name?: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsString()
  @IsOptional()
  end?: string;

  // `id` previously had no validation decorators, so a missing or
  // non-string id passed validation and failed later as a 500.
  @IsString()
  @IsNotEmpty()
  id: string;
}
