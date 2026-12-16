import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { slugify } from 'src/utils/slugGenerator';
import { StatisticsService } from 'src/statistics/statistics.service';
import { isDateBefore } from 'src/utils/dateChecker';

@Injectable()
export class ProjectService {
  constructor(
    private prisma: PrismaService,
    private statisticsService: StatisticsService,
  ) {}

  async getById(userId: string, id: string) {
    const project = await this.prisma.project.findUnique({
      where: {
        id,
        OR: [
          {
            userId,
          },

          {
            members: {
              some: {
                userId,
              },
            },
          },
        ],
      },
    });

    if (!project)
      throw new NotFoundException(
        `Project with id: ${id} and userId: ${userId} not found`,
      );

    return project;
  }

  async getAll(userId: string) {
    return await this.prisma.project.findMany({
      where: {
        OR: [
          {
            userId,
          },
          {
            members: {
              some: {
                userId,
              },
            },
          },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        members: true,
      },
    });
  }

  async create(userId: string) {
    // Pick the first unused "Untitled N" name. Deriving the name from
    // the project count produced duplicates after a project was
    // deleted (count goes back down to an already-used suffix).
    const existing = await this.prisma.project.findMany({
      where: { userId },
      select: { name: true },
    });
    const existingNames = new Set(existing.map((project) => project.name));

    let suffix = 0;
    let projectName = 'Untitled';
    while (existingNames.has(projectName)) {
      suffix += 1;
      projectName = `Untitled ${suffix}`;
    }

    const project = await this.prisma.project.create({
      data: {
        name: projectName,
        end: '',
        image: '',
        slug: slugify(projectName),
        ownerId: userId,
        user: {
          connect: {
            id: userId,
          },
        },
      },
    });

    await this.statisticsService.create(project.id);

    return project;
  }

  async delete(userId: string, id: string) {
    const project = await this.getById(userId, id);

    // getById also succeeds for project members. Deleting with
    // `where: { id, userId }` then failed inside Prisma as a 500 for
    // members; report it as a clear 403 instead. Only the owner may
    // delete a project.
    if (project.userId !== userId) {
      throw new ForbiddenException(
        'Only the project owner can delete this project',
      );
    }

    await this.prisma.project.delete({
      where: {
        id: project.id,
      },
    });

    return {
      message: 'Successfully deleted',
    };
  }

  async update(dto: UpdateProjectDto, userId: string) {
    const project = await this.getById(userId, dto.id);

    if (dto.end) {
      isDateBefore({ deadLine: dto.end, createdAt: project.createdAt });
    }

    const name = dto.name || project.name;
    // Keep the previous slug when the new name slugifies to an empty
    // string (for example a name with no Latin letters/digits).
    const slug = slugify(name) || project.slug;

    const updated = await this.prisma.project.update({
      where: {
        id: project.id,
      },
      data: {
        // Preserve existing values on partial updates instead of
        // overwriting them with `undefined`/empty fallbacks.
        image: dto.image ?? project.image,
        name,
        end: dto.end ?? project.end,
        slug,
      },
    });

    return updated;
  }
}
