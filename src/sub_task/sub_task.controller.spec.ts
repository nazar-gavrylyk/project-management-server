import { Test, TestingModule } from '@nestjs/testing';
import { SubTaskController } from './sub_task.controller';
import { SubTaskService } from './sub_task.service';

// The scaffold version of this spec instantiated SubTaskController without
// providing its constructor dependencies, so the suite failed during
// dependency injection before any assertion ran. Dependencies are
// mocked here; behaviour tests can stub the methods they need.
describe('SubTaskController', () => {
  let controller: SubTaskController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubTaskController],
      providers: [
        { provide: SubTaskService, useValue: {} },
      ],
    }).compile();

    controller = module.get<SubTaskController>(SubTaskController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
