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
  const workingDir = process.cwd();
  
  console.log(`Starting worker for job ${jobId}`);
  console.log(`Python executable: ${pythonExecutable}`);
  console.log(`Working directory: ${workingDir}`);
  console.log(`Upload dir: ${uploadDir}`);
  console.log(`Result dir: ${resultDir}`);
  
  const child = spawn(pythonExecutable, ['-m', 'worker.cli', '--job-id', jobId, '--input', uploadDir, '--output', resultDir], {
    cwd: workingDir,
    detached: true,
    stdio: ['ignore', 'pipe', 'pipe']
  });
  
  child.stdout?.on('data', (data) => {
    console.log(`Worker stdout: ${data}`);
  });
  
  child.stderr?.on('data', (data) => {
    console.error(`Worker stderr: ${data}`);
  });
  
  child.on('error', (error) => {
    console.error(`Worker process error: ${error}`);
  });
  
  child.on('exit', (code) => {
    console.log(`Worker process exited with code: ${code}`);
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
