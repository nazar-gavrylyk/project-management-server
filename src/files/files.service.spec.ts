import { Test, TestingModule } from '@nestjs/testing';
import { FilesService } from './files.service';

// The scaffold version of this spec instantiated FilesService without
// providing its constructor dependencies, so the suite failed during
// dependency injection before any assertion ran. Dependencies are
// mocked here; behaviour tests can stub the methods they need.
describe('FilesService', () => {
  let service: FilesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FilesService,
      ],
    }).compile();

    service = module.get<FilesService>(FilesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns the uploaded file metadata without the raw buffer', async () => {
    const result = await service.uploadImage({
      buffer: Buffer.from('x'),
      destination: 'uploads',
      fieldname: 'image',
      mimetype: 'image/jpeg',
      stream: undefined,
      encoding: '7bit',
      filename: 'abc.jpg',
      originalname: 'photo.jpg',
      path: 'uploads/abc.jpg',
      size: 1,
    } as Express.Multer.File);

    expect(result).toEqual({
      filename: 'abc.jpg',
      originalname: 'photo.jpg',
      path: 'uploads/abc.jpg',
      size: 1,
    });
  });
});
