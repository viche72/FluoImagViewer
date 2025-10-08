import type { NextApiRequest, NextApiResponse } from 'next';
import { loadResult } from '../../../lib/result-store';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { jobId } = req.query;
  if (typeof jobId !== 'string') {
    return res.status(400).json({ error: 'Invalid job id' });
  }

  try {
    const result = await loadResult(jobId);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(404).json({ error: 'Result not found' });
  }
}
