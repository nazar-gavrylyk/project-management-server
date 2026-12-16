import { IsEnum, IsOptional, IsString } from 'class-validator';
import { EnumNotificationType } from '@prisma/client';

export class CreateNotificationDto {
  @IsString()
  content: string;

  @IsEnum(EnumNotificationType)
  @IsOptional()
  type?: EnumNotificationType;

  @IsString()
  recipientId: string;

  @IsString()
  @IsOptional()
  projectId?: string;
}
