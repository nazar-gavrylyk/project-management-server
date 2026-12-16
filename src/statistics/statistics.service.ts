import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  // Statistics are scoped to projects the caller owns or is a member of.
  // Previously `getAll` returned every project's statistics to any
  // authenticated user, and `getByProjectId` had no access check.
  async getAll(userId: string) {
    return await this.prisma.statistics.findMany({
      where: {
        project: {
          OR: [{ userId }, { members: { some: { userId } } }],
        },
      },
    });
  }

  async getByProjectIdForUser(userId: string, projectId: string) {
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [{ userId }, { members: { some: { userId } } }],
      },
      select: { id: true },
    });

    if (!project) {
      throw new NotFoundException(
        `Statistics for project: ${projectId} not found`,
      );
    }

    return this.getByProjectId(projectId);
  }

  async getByProjectId(projectId: string) {
    const statistics = await this.prisma.statistics.findUnique({
      where: {
        projectId,
      },
      select: {
        projectId: true,
        tasksCompleted: true,
        tasksDeleted: true,
        createdAt: true,
        project: {
          select: {
            tasks: true,
          },
        },
      },
    });

    if (!statistics)
      throw new NotFoundException(
        `Statistics for project: ${projectId} not found`,
      );

    return statistics;
  }

  async create(projectId: string) {
    return await this.prisma.statistics.create({
      data: {
        project: {
          connect: {
            id: projectId,
          },
        },
      },
    });
  }

  async delete(projectId: string) {
    const statistics = await this.getByProjectId(projectId);

    return await this.prisma.statistics.delete({
      where: {
        projectId: statistics.projectId,
      },
    });
  }

  async updateTasksCompleted({
    projectId,
    type,
  }: {
    projectId: string;
    type: 'increment' | 'decrement';
  }) {
    if (type === 'increment') {
      // Atomic increment (and create the row if it is missing) instead
      // of a read-modify-write that loses concurrent updates.
      return await this.prisma.statistics.upsert({
        where: { projectId },
        create: { projectId, tasksCompleted: 1 },
        update: { tasksCompleted: { increment: 1 } },
      });
    }

    // Decrement only when the counter is positive so it cannot go
    // below zero.
    await this.prisma.statistics.updateMany({
      where: { projectId, tasksCompleted: { gt: 0 } },
      data: { tasksCompleted: { decrement: 1 } },
    });

    return this.getByProjectId(projectId);
  }

  async updateTasksDeleted(projectId: string) {
    return await this.prisma.statistics.upsert({
      where: { projectId },
      create: { projectId, tasksDeleted: 1 },
      update: { tasksDeleted: { increment: 1 } },
    });
  }
}
