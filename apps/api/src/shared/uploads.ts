import multer from "multer";
import { HttpError } from "./httpError";

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/heic": ".heic",
  "audio/mpeg": ".mp3",
  "audio/mp4": ".m4a",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/ogg": ".ogg",
  "audio/webm": ".webm",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "application/pdf": ".pdf",
  "text/plain": ".txt",
};

const IMAGE_MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/heic": ".heic",
};

export function uploadExtension(mimetype: string) {
  return MIME_EXTENSIONS[mimetype] || "";
}

export function isAllowedUpload(mimetype: string) {
  return Boolean(MIME_EXTENSIONS[mimetype]);
}

export function reportFileFilter(_req: unknown, file: Express.Multer.File, callback: multer.FileFilterCallback) {
  if (!isAllowedUpload(file.mimetype)) {
    return callback(new HttpError(400, `Unsupported file type: ${file.mimetype || "unknown"}`));
  }
  return callback(null, true);
}

export function avatarFileFilter(_req: unknown, file: Express.Multer.File, callback: multer.FileFilterCallback) {
  if (!IMAGE_MIME_EXTENSIONS[file.mimetype]) {
    return callback(new HttpError(400, "Avatar must be a JPEG, PNG, WebP, GIF or HEIC image"));
  }
  return callback(null, true);
}

export function avatarExtension(mimetype: string) {
  return IMAGE_MIME_EXTENSIONS[mimetype] || ".jpg";
}
