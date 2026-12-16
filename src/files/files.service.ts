import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { unlink } from 'node:fs/promises';
import { basename, join, resolve, sep } from 'node:path';

@Injectable()
export class FilesService {
  async uploadImage(image: Express.Multer.File) {
    if (!image) {
      throw new BadRequestException('Image file is required');
    }

    const {
      buffer,
      destination,
      fieldname,
      mimetype,
      stream,
      encoding,
      ...rest
    } = image;
    return rest;
  }

  async deleteImage(imageName: string) {
    if (!imageName || typeof imageName !== 'string') {
      throw new BadRequestException('Image name is required');
    }

    // Only allow deleting a plain file name inside the uploads
    // directory. Previously `uploads/${imageName}` was passed straight
    // to unlink, so a name like `../../src/main.ts` could delete
    // arbitrary files the server process can access.
    if (basename(imageName) !== imageName) {
      throw new BadRequestException('Invalid image name');
    }

    const uploadsDir = resolve('uploads');
    const imagePath = join(uploadsDir, imageName);

    if (!imagePath.startsWith(uploadsDir + sep)) {
      throw new BadRequestException('Invalid image name');
    }

    try {
      // Await the deletion and report its real outcome instead of
      // returning success immediately and throwing inside a callback.
      await unlink(imagePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new NotFoundException('Image not found');
      }
      throw error;
    }

    return {
      success: true,
    };
  }
}
