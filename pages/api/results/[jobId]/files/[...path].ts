import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';
import path from 'path';
import mime from 'mime';
import { getJobResultDir } from '../../../../../lib/paths';

export const config = {
  api: {
    bodyParser: false
  }
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).end();
  }

  const { jobId, path: segments } = req.query;
  if (typeof jobId !== 'string' || !Array.isArray(segments)) {
    return res.status(400).end('Invalid request');
  }

  const filePath = path.join(getJobResultDir(jobId), ...segments);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return res.status(404).end('Not found');
  }

  const stream = fs.createReadStream(filePath);
  const type = mime.getType(filePath) ?? 'application/octet-stream';
  res.setHeader('Content-Type', type);
  stream.pipe(res);
}
