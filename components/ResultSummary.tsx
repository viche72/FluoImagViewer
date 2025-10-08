import { z } from 'zod';
import { resultSchema } from '../lib/schemas';

export type AnalysisResult = z.infer<typeof resultSchema>;

interface ResultSummaryProps {
  result: AnalysisResult;
}

export function ResultSummary({ result }: ResultSummaryProps) {
  return (
    <section style={{ background: '#161b22', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid #30363d' }}>
      <h2 style={{ marginTop: 0 }}>Quantitative Metrics</h2>
      <div style={{ display: 'grid', gap: '1.2rem' }}>
        <div>
          <h3 style={{ marginBottom: '0.4rem' }}>Dendrite Summary</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            <li>Total length: {result.metrics.dendrite.total_length_um.toFixed(2)} µm</li>
            <li>Branch count: {result.metrics.dendrite.branch_count}</li>
            <li>Mean branch thickness: {result.metrics.dendrite.mean_thickness_um.toFixed(2)} µm</li>
          </ul>
        </div>
        <div>
          <h3 style={{ marginBottom: '0.4rem' }}>Channel Intensities</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.25rem' }}>
            {result.metrics.channels.map((channel) => (
              <li key={channel.name}>
                {channel.name}: mean {channel.mean_intensity.toFixed(2)} / max {channel.max_intensity.toFixed(2)}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 style={{ marginBottom: '0.4rem' }}>Files</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.3rem' }}>
            <li>
              <a href={`/results/${result.jobId}/metrics.csv`} rel="noreferrer" target="_blank">
                Download metrics.csv
              </a>
            </li>
            <li>
              <a href={`/results/${result.jobId}/overlays/masks`} rel="noreferrer" target="_blank">
                Download segmentation masks
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
