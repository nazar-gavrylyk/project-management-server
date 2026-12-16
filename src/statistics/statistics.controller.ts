import { Controller, Get, Param } from '@nestjs/common';
import { StatisticsService } from './statistics.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { CurrentUser } from 'src/auth/decorators/user.decorator';

@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('/all')
  @Auth()
  async getAll(@CurrentUser('id') userId: string) {
    return await this.statisticsService.getAll(userId);
  }

  @Get('/:projectId')
  @Auth()
  async getOne(
    @CurrentUser('id') userId: string,
    @Param('projectId') projectId: string,
  ) {
    return await this.statisticsService.getByProjectIdForUser(
      userId,
      projectId,
    );
  }
}
