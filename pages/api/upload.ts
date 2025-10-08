import type { NextApiRequest, NextApiResponse } from 'next';
import formidable, { File } from 'formidable';
import fs from 'fs/promises';
import path from 'path';
import { spawn } from 'child_process';
import { createJob } from '../../lib/job';
import { ensureDir } from '../../lib/fs';

export const config = {
  api: {
    bodyParser: false
  }
};

async function saveFiles(files: File[], destination: string) {
  await ensureDir(destination);
  await Promise.all(
    files.map(async (file) => {
      const target = path.join(destination, file.originalFilename ?? file.newFilename);
      await fs.copyFile(file.filepath, target);
    })
  );
}

function runWorker(jobId: string, uploadDir: string, resultDir: string) {
  const pythonExecutable = process.env.WORKER_PYTHON ?? 'python';
  const child = spawn(pythonExecutable, ['-m', 'worker.cli', '--job-id', jobId, '--input', uploadDir, '--output', resultDir], {
    detached: true,
    stdio: 'ignore'
  });
  child.unref();
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const form = formidable({ multiples: true });

  const { jobId, uploadDir, resultDir } = await createJob();

  const files = await new Promise<File[]>((resolve, reject) => {
    form.parse(req, (err, _fields, files) => {
      if (err) {
        reject(err);
        return;
      }
      const collected: File[] = [];
      const typed = files as Record<string, File | File[]>;
      for (const value of Object.values(typed)) {
        if (Array.isArray(value)) {
          collected.push(...value);
        } else if (value) {
          collected.push(value as File);
        }
      }
      resolve(collected);
    });
  });

  if (!files.length) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  await saveFiles(files, uploadDir);
  runWorker(jobId, uploadDir, resultDir);

  return res.status(201).json({ jobId });
}
