import { Test, TestingModule } from '@nestjs/testing';
import { SubTaskService } from './sub_task.service';
import { PrismaService } from 'src/prisma/prisma.service';

// The scaffold version of this spec instantiated SubTaskService without
// providing its constructor dependencies, so the suite failed during
// dependency injection before any assertion ran. Dependencies are
// mocked here; behaviour tests can stub the methods they need.
describe('SubTaskService', () => {
  let service: SubTaskService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubTaskService,
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    service = module.get<SubTaskService>(SubTaskService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
