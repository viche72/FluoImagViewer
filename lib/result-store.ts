import fs from 'fs/promises';
import path from 'path';
import { resultSchema } from './schemas';
import { getJobResultDir } from './paths';

export async function loadResult(jobId: string) {
  const resultDir = getJobResultDir(jobId);
  const summaryPath = path.join(resultDir, 'summary.json');
  const file = await fs.readFile(summaryPath, 'utf-8');
  const json = JSON.parse(file);
  return resultSchema.parse(json);
}
