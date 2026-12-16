import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateSubTaskDto } from './dto/create-sub_task.dto';
import { UpdateSubTaskDto } from './dto/update-sub_task.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SubTaskService {
  constructor(private prisma: PrismaService) {}

  // Sub-tasks are only reachable through a task in a project the caller
  // owns or is a member of. Previously any authenticated user could
  // access any sub-task by id.
  private async assertTaskAccess(userId: string, taskId: string) {
    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        project: {
          OR: [{ userId }, { members: { some: { userId } } }],
        },
      },
      select: { id: true },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }
  }

  async getOneById(userId: string, taskId: string, id: string) {
    await this.assertTaskAccess(userId, taskId);

    const subTask = await this.prisma.subTask.findUnique({
      where: {
        id,
        taskId,
      },
    });

    if (!subTask) {
      throw new NotFoundException('Sub task not found');
    }

    return subTask;
  }

  async getAll(userId: string, taskId: string) {
    await this.assertTaskAccess(userId, taskId);

    const subtasks = await this.prisma.subTask.findMany({
      where: {
        taskId,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return subtasks;
  }

  async create(userId: string, taskId: string, dto: CreateSubTaskDto) {
    await this.assertTaskAccess(userId, taskId);

    const newSubTask = await this.prisma.subTask.create({
      data: {
        title: dto.title,
        task: {
          connect: {
            id: taskId,
          },
        },
      },
    });

    return newSubTask;
  }

  async delete(userId: string, taskId: string, id: string) {
    const task = await this.getOneById(userId, taskId, id);

    const deleted = await this.prisma.subTask.delete({
      where: {
        id: task.id,
        taskId: task.taskId,
      },
    });

    return { deleted, message: 'Successfully deleted' };
  }

  async update(userId: string, dto: UpdateSubTaskDto) {
    const subTask = await this.getOneById(userId, dto.taskId, dto.id);

    const updated = await this.prisma.subTask.update({
      where: {
        id: dto.id,
        taskId: dto.taskId,
      },
      data: {
        title: dto.title || subTask.title,
        isCompleted: dto.isCompleted ?? subTask.isCompleted,
      },
    });
    return updated;
  }
}
