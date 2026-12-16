import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { SubTaskService } from './sub_task.service';
import { CreateSubTaskDto } from './dto/create-sub_task.dto';
import { UpdateSubTaskDto } from './dto/update-sub_task.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { CurrentUser } from 'src/auth/decorators/user.decorator';

@Controller('sub-task')
export class SubTaskController {
  constructor(private readonly subTaskService: SubTaskService) {}

  @Get('all/:taskId')
  @Auth()
  async getAll(
    @CurrentUser('id') userId: string,
    @Param('taskId') taskId: string,
  ) {
    return await this.subTaskService.getAll(userId, taskId);
  }

  @UsePipes(new ValidationPipe({ whitelist: true }))
  @Post('create/:taskId')
  @Auth()
  async create(
    @CurrentUser('id') userId: string,
    @Param('taskId') taskId: string,
    @Body() dto: CreateSubTaskDto,
  ) {
    return await this.subTaskService.create(userId, taskId, dto);
  }

  @Delete('delete/:taskId/:id')
  @Auth()
  async delete(
    @CurrentUser('id') userId: string,
    @Param('taskId') taskId: string,
    @Param('id') id: string,
  ) {
    return await this.subTaskService.delete(userId, taskId, id);
  }

  @UsePipes(new ValidationPipe({ whitelist: true }))
  @Put('update')
  @Auth()
  async update(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateSubTaskDto,
  ) {
    return await this.subTaskService.update(userId, dto);
  }
}
