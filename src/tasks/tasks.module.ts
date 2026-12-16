import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectService } from '../project/project.service';
import { ProjectModule } from '../project/project.module';
import { StatisticsModule } from '../statistics/statistics.module';

@Module({
  controllers: [TasksController],
  providers: [TasksService, PrismaService, ProjectService],
  imports: [ProjectModule, StatisticsModule],
})
export class TasksModule {}
