import { Test, TestingModule } from '@nestjs/testing';
import { NodemailerController } from './nodemailer.controller';
import { NodemailerService } from './nodemailer.service';

// The scaffold version of this spec instantiated NodemailerController without
// providing its constructor dependencies, so the suite failed during
// dependency injection before any assertion ran. Dependencies are
// mocked here; behaviour tests can stub the methods they need.
describe('NodemailerController', () => {
  let controller: NodemailerController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NodemailerController],
      providers: [
        { provide: NodemailerService, useValue: {} },
      ],
    }).compile();

    controller = module.get<NodemailerController>(NodemailerController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
