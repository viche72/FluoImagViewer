import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';
import { getOpenAIClient } from '../../../lib/openai';

const metricsSchema = z
  .object({
    dendrite: z
      .object({
        total_length_um: z.number(),
        branch_count: z.number(),
        mean_thickness_um: z.number()
      })
      .optional(),
    channels: z
      .array(
        z.object({
          name: z.string(),
          mean_intensity: z.number(),
          max_intensity: z.number()
        })
      )
      .optional()
  })
  .nullable();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const parseResult = metricsSchema.safeParse(req.body?.metrics ?? null);
  if (!parseResult.success) {
    return res.status(400).json({ error: 'Invalid metrics payload' });
  }

  const client = getOpenAIClient();

  const prompt = `You are a fluorescence microscopy expert. Summarize the dendrite and channel metrics for job ${
    req.query.jobId
  } in a concise lab note.`;

  const metricsDescription = JSON.stringify(parseResult.data, null, 2);

  const completion = await client.responses.create({
    model: 'gpt-4.1-mini',
    input: [
      {
        role: 'system',
        content: 'Generate concise microscopy observations.'
      },
      {
        role: 'user',
        content: `${prompt}\nMetrics:\n${metricsDescription}`
      }
    ]
  });

  const observation = completion.output_text ?? 'No observation generated.';

  return res.status(200).json({ observation });
}
