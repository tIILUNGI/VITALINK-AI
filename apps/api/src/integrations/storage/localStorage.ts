import fs from "fs";
import path from "path";
import { env } from "../../config/env";

export function ensureStorage() {
  fs.mkdirSync(env.storageLocalPath, { recursive: true });
}

export function resolveStoragePath(filename: string) {
  return path.join(env.storageLocalPath, filename);
}

export function publicFileUrl(filename: string) {
  return `/uploads/${filename}`;
}
