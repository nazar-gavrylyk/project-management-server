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
import { TasksService } from './tasks.service';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { CurrentUser } from 'src/auth/decorators/user.decorator';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get('/all/:projectId')
  @Auth()
  async getAll(
    @CurrentUser('id') userId: string,
    @Param('projectId') projectId: string,
  ) {
    return await this.tasksService.getAll(userId, projectId);
  }

  @Get('/get-one/:projectId/:id')
  @Auth()
  async getOneById(
    @CurrentUser('id') userId: string,
    @Param('projectId') projectId: string,
    @Param('id') id: string,
  ) {
    return await this.tasksService.getOneById(userId, projectId, id);
  }

  @Post('/:projectId')
  @Auth()
  async create(
    @CurrentUser('id') userId: string,
    @Param('projectId') projectId: string,
  ) {
    return await this.tasksService.create(userId, projectId);
  }

  @Delete('/:projectId/:id')
  @Auth()
  async delete(
    @CurrentUser('id') userId: string,
    @Param('projectId') projectId: string,
    @Param('id') id: string,
  ) {
    return await this.tasksService.delete(userId, projectId, id);
  }

  @Put('/update')
  @Auth()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async update(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return await this.tasksService.update(userId, dto);
  }
}
