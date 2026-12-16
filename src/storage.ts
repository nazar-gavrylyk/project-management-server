import { Request } from 'express';
import { diskStorage } from 'multer';
import { randomBytes } from 'node:crypto';

// Derive the stored extension from the validated MIME type, never from
// the client-supplied file name: previously an upload named
// `evil.html` (or similar) kept its extension and was then served from
// the static /uploads route.
const EXTENSION_BY_MIME_TYPE: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

const normalizeFileName = (req: Request, file: Express.Multer.File, cb) => {
  const extension = EXTENSION_BY_MIME_TYPE[file.mimetype];

  if (!extension) {
    cb(new Error('Only JPEG and PNG images are allowed'), '');
    return;
  }

  // Cryptographically random name instead of Math.random()-based ids,
  // which were biased and could produce two-character hex chunks.
  cb(null, `${randomBytes(16).toString('hex')}${extension}`);
};

export const fileStorage = diskStorage({
  destination: './uploads',
  filename: normalizeFileName,
});
