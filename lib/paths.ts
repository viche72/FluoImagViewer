import path from 'path';

const root = process.cwd();

export const ANALYSIS_ROOT = path.join(root, 'analysis');
export const UPLOAD_DIR = path.join(ANALYSIS_ROOT, 'uploads');
export const RESULT_DIR = path.join(ANALYSIS_ROOT, 'results');

export function getJobUploadDir(jobId: string) {
  return path.join(UPLOAD_DIR, jobId);
}

export function getJobResultDir(jobId: string) {
  return path.join(RESULT_DIR, jobId);
}
