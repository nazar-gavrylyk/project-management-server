import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { StatisticsService } from 'src/statistics/statistics.service';
import { isDateBefore } from 'src/utils/dateChecker';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private statisticsService: StatisticsService,
  ) {}

  // Every task operation must be scoped to a project the caller owns or
  // is a member of. Previously the caller's id was never passed in, so
  // any authenticated user could access any project's tasks by id.
  private async assertProjectAccess(userId: string, projectId: string) {
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [{ userId }, { members: { some: { userId } } }],
      },
      select: { id: true },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }
  }

  async getAll(userId: string, projectId: string) {
    await this.assertProjectAccess(userId, projectId);

    const tasks = await this.prisma.task.findMany({
      where: {
        projectId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        subTasks: true,
        project: {
          include: {
            members: true,
          },
        },
      },
    });

    const tasksWithProgress = tasks.map((task) => {
      const totalSubtasks = task.subTasks.length;
      const completedSubtasks = task.subTasks.filter(
        (subtask) => subtask.isCompleted,
      ).length;
      const progressPercent =
        totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

      return {
        ...task,
        progressPercent,
      };
    });

    return tasksWithProgress;
  }

  async getOneById(userId: string, projectId: string, id: string) {
    await this.assertProjectAccess(userId, projectId);

    const task = await this.prisma.task.findUnique({
      where: {
        id,
        projectId,
      },
      include: {
        subTasks: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async create(userId: string, projectId: string) {
    await this.assertProjectAccess(userId, projectId);

    // Count only this project's tasks: the previous global count leaked
    // the total number of tasks across all projects and produced
    // duplicate titles after deletions.
    const tasksCount = await this.prisma.task.count({
      where: { projectId },
    });

    let title = tasksCount > 0 ? `Untitled ${tasksCount}` : 'Untitled';

    const newTask = await this.prisma.task.create({
      data: {
        title: title,
        description: '',
        priority: 'low',
        status: 'inQueue',
        isCompleted: false,
        dueDate: '',
        project: {
          connect: {
            id: projectId,
          },
        },
      },
    });

    return newTask;
  }

  async delete(userId: string, projectId: string, id: string) {
    const task = await this.getOneById(userId, projectId, id);

    const deleted = await this.prisma.task.delete({
      where: {
        id: task.id,
        projectId: task.projectId,
      },
    });

    // Count the deletion only after it actually happened.
    await this.statisticsService.updateTasksDeleted(projectId);

    return { task: deleted, message: 'Successfully deleted' };
  }

  async update(userId: string, dto: UpdateTaskDto) {
    const task = await this.getOneById(userId, dto.projectId, dto.id);
    isDateBefore({ createdAt: task.createdAt, deadLine: dto.dueDate });

    const wasCompleted = task.isCompleted || task.status === 'completed';

    const updateData = {
      title: dto.title || task.title,
      description: dto.description ?? task.description,
      status: task.status,
      priority: dto.priority || task.priority,
      dueDate: dto.dueDate || task.dueDate,
      isCompleted: task.isCompleted,
    };

    if (dto.isCompleted === false && dto.status === 'completed') {
      // Explicitly un-completing a task that is being marked completed.
      updateData.status = 'testing';
      updateData.isCompleted = false;
    } else if (dto.status === 'completed' || dto.isCompleted === true) {
      updateData.status = 'completed';
      updateData.isCompleted = true;
    } else if (dto.status !== undefined || dto.isCompleted === false) {
      updateData.status =
        dto.status ??
        (task.status === 'completed' ? 'testing' : task.status);
      updateData.isCompleted = false;
    }
    // Otherwise this is a partial update that does not mention
    // completion, so the existing status/isCompleted are preserved
    // instead of silently un-completing the task.

    const updated = await this.prisma.task.update({
      where: {
        id: dto.id,
        projectId: dto.projectId,
      },
      data: updateData,
    });

    // Adjust the counter only on an actual completion transition, and
    // await it. Previously every update of a completed task incremented
    // the counter again (fire-and-forget) and un-completing never
    // decremented it.
    const isCompletedNow = updateData.isCompleted;
    if (!wasCompleted && isCompletedNow) {
      await this.statisticsService.updateTasksCompleted({
        projectId: dto.projectId,
        type: 'increment',
      });
    } else if (wasCompleted && !isCompletedNow) {
      await this.statisticsService.updateTasksCompleted({
        projectId: dto.projectId,
        type: 'decrement',
      });
    }

    return updated;
  }
}
