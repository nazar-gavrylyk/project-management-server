import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { CurrentUser } from 'src/auth/decorators/user.decorator';
import { RejectNotificationDto } from './dto/reject-notification.dto';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('/my')
  @Auth()
  async getAll(@CurrentUser('id') id: string) {
    return await this.notificationsService.getAll(id);
  }

  @Post('/see')
  @Auth()
  async see(@CurrentUser('id') id: string) {
    return await this.notificationsService.see(id);
  }

  @Post('/invitation')
  @Auth()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async createInvitation(
    @Body() dto: CreateNotificationDto,
    @CurrentUser('id') id: string,
  ) {
    return await this.notificationsService.createInvitation(dto, id);
  }

  @Delete('/delete/:id')
  @Auth()
  async delete(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return await this.notificationsService.delete(userId, id);
  }

  @Auth()
  @Post('/reject')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async rejectInvitation(
    @Body() dto: RejectNotificationDto,
    @CurrentUser('id') userId: string,
  ) {
    return await this.notificationsService.rejectInvitation(dto, userId);
  }
}
