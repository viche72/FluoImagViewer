import fs from 'fs/promises';

export async function ensureDir(path: string) {
  await fs.mkdir(path, { recursive: true });
}

export async function removeDir(path: string) {
  await fs.rm(path, { recursive: true, force: true });
}
