import { Module } from '@nestjs/common';
import { ProjectService } from './project.service';
import { ProjectController } from './project.controller';
import { PrismaService } from '../prisma/prisma.service';
import { StatisticsService } from '../statistics/statistics.service';
import { StatisticsModule } from '../statistics/statistics.module';

@Module({
  controllers: [ProjectController],
  providers: [ProjectService, PrismaService, StatisticsService],
  exports: [ProjectService, StatisticsService],
  imports: [StatisticsModule],
})
export class ProjectModule {}
