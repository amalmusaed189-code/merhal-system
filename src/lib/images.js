// Image upload rules (decision 22, FR10.5, FR10.10): JPEG/PNG only, 5 MB, 4096 x 4096 px, 16,777,216 pixels.
// multer receives the file, file-type checks the real signature, sharp decodes and re-encodes it (metadata removed).
// The processed file is written to uploads/temp and moved to uploads/images only after the database COMMIT.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import { fieldError } from './errors.js';
import { log } from './log.js';

const MAX = 5 * 1024 * 1024;
export const TEMP = path.resolve('uploads/temp');
export const IMAGES = path.resolve('uploads/images');
fs.mkdirSync(TEMP, { recursive: true });
fs.mkdirSync(IMAGES, { recursive: true });

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX, files: 1 } });

/** Express middleware for one optional image field. */
export function imageField(name) {
  const mw = upload.single(name);
  return (req, res, next) => mw(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') return next(fieldError(name, 'v_img_size'));
    return next(fieldError(name, 'v_img_bad'));
  });
}

/**
 * Validates and re-encodes an uploaded image. Returns { tempFile, publicPath, commit(), discard() }.
 * Must be called BEFORE opening a transaction (no slow work while holding locks).
 */
export async function processImage(file, field = 'image') {
  if (!file) return null;
  const type = await fileTypeFromBuffer(file.buffer);
  if (!type || !['image/jpeg', 'image/png'].includes(type.mime)) throw fieldError(field, 'v_img_type');
  let meta;
  try { meta = await sharp(file.buffer).metadata(); } catch { throw fieldError(field, 'v_img_bad'); }
  if (!meta.width || !meta.height) throw fieldError(field, 'v_img_bad');
  if (meta.width > 4096 || meta.height > 4096 || meta.width * meta.height > 16777216) throw fieldError(field, 'v_img_dim');
  let out;
  try {
    const img = sharp(file.buffer).rotate(); // apply orientation, then metadata is dropped on output
    out = type.mime === 'image/png' ? await img.png({ compressionLevel: 9 }).toBuffer() : await img.jpeg({ quality: 85 }).toBuffer();
  } catch { throw fieldError(field, 'v_img_bad'); }
  if (out.length > MAX) throw fieldError(field, 'v_img_size');
  const name = crypto.randomUUID() + (type.mime === 'image/png' ? '.png' : '.jpg');
  const tempFile = path.join(TEMP, name);
  fs.writeFileSync(tempFile, out, { mode: 0o644 });
  return {
    publicPath: '/uploads/' + name,
    commit() { fs.renameSync(tempFile, path.join(IMAGES, name)); },
    discard() { fs.rmSync(tempFile, { force: true }); }
  };
}

/** Deletes an uploaded image file (only files under /uploads/; seed images are never deleted). */
export function removeImage(publicPath) {
  if (!publicPath || !publicPath.startsWith('/uploads/')) return;
  const file = path.join(IMAGES, path.basename(publicPath));
  try { fs.rmSync(file, { force: true }); } catch (e) { log.error('image_cleanup_failed', { message: e.message }); }
}
