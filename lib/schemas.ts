import { z } from 'zod';

export const channelMetricSchema = z.object({
  name: z.string(),
  mean_intensity: z.number(),
  max_intensity: z.number()
});

export const dendriteMetricSchema = z.object({
  total_length_um: z.number(),
  branch_count: z.number(),
  mean_thickness_um: z.number()
});

export const resultSchema = z.object({
  jobId: z.string(),
  createdAt: z.string(),
  metrics: z.object({
    dendrite: dendriteMetricSchema,
    channels: z.array(channelMetricSchema)
  }),
  files: z.object({
    metricsCsv: z.string(),
    summaryJson: z.string(),
    overlaysDir: z.string()
  })
});

export type ResultSchema = typeof resultSchema;
