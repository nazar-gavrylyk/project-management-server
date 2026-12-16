import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(async () => {
    // PrismaClient reads DATABASE_URL when it is constructed; provide a
    // syntactically valid placeholder so this spec does not depend on a
    // developer's local .env. No connection is opened here.
    process.env.DATABASE_URL ??=
      'postgresql://user:password@localhost:5432/database';

    const module: TestingModule = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
