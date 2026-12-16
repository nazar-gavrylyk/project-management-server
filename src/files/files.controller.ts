import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  ParseFilePipeBuilder,
  Delete,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { FilesService } from './files.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { fileStorage } from '../storage';
import { Auth } from 'src/auth/decorators/auth.decorator';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post('upload')
  @Auth()
  @UseInterceptors(
    FileInterceptor('image', {
      storage: fileStorage,
      // Without a size limit an authenticated user could fill the
      // disk with a single upload.
      limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
    }),
  )
  uploadImage(
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          // Anchor the check to the actual image MIME types instead of
          // an unanchored substring pattern.
          fileType: /^image\/(jpeg|png)$/,
        })
        .build({
          // The service cannot handle a missing file, so require one
          // here instead of crashing on destructuring `undefined`.
          fileIsRequired: true,
        }),
    )
    image: Express.Multer.File,
  ) {
    return this.filesService.uploadImage(image);
  }

  @Delete('delete')
  @Auth()
  async deleteImage(@Body() data: { imageName: string }) {
    if (typeof data?.imageName !== 'string') {
      throw new BadRequestException('Image name is required');
    }
    return await this.filesService.deleteImage(data.imageName);
  }
}
