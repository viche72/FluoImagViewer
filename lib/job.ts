import crypto from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import { ensureDir } from './fs';
import { getJobUploadDir, getJobResultDir } from './paths';

export interface JobContext {
  jobId: string;
  uploadDir: string;
  resultDir: string;
}

export async function createJob(): Promise<JobContext> {
  const jobId = crypto.randomUUID();
  const uploadDir = getJobUploadDir(jobId);
  const resultDir = getJobResultDir(jobId);
  await ensureDir(uploadDir);
  await ensureDir(resultDir);
  return { jobId, uploadDir, resultDir };
}

export async function listJobFiles(dir: string) {
  const entries = await fs.readdir(dir);
  return entries.map((entry) => path.join(dir, entry));
}
