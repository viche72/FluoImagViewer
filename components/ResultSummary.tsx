import { z } from 'zod';
import { resultSchema } from '../lib/schemas';

export type AnalysisResult = z.infer<typeof resultSchema>;

interface ResultSummaryProps {
  result: AnalysisResult;
}

export function ResultSummary({ result }: ResultSummaryProps) {
  return (
    <section style={{ background: '#161b22', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid #30363d' }}>
      <h2 style={{ marginTop: 0 }}>Analysis Results</h2>
      
      {/* Segmentation Overlay */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '0.4rem' }}>Segmentation Results</h3>
        <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <div>
            <h4 style={{ marginBottom: '0.5rem', fontSize: '0.875rem', color: '#8b949e' }}>Overlay (Red: Original, Green: Detected)</h4>
            <img 
              src={`/api/results/${result.jobId}/files/overlays/overlay_001.png`}
              alt="Segmentation overlay showing original image (red) with detected structures (green)"
              style={{ 
                width: '100%', 
                height: 'auto', 
                border: '1px solid #30363d',
                borderRadius: '0.5rem',
                background: '#0d1117'
              }}
            />
          </div>
          <div>
            <h4 style={{ marginBottom: '0.5rem', fontSize: '0.875rem', color: '#8b949e' }}>Segmentation Mask</h4>
            <img 
              src={`/api/results/${result.jobId}/files/overlays/masks/mask_001.png`}
              alt="Binary segmentation mask showing detected structures"
              style={{ 
                width: '100%', 
                height: 'auto', 
                border: '1px solid #30363d',
                borderRadius: '0.5rem',
                background: '#0d1117'
              }}
            />
          </div>
        </div>
      </div>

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
              <a href={`/api/results/${result.jobId}/files/${result.files.metricsCsv}`} rel="noreferrer" target="_blank">
                Download metrics.csv
              </a>
            </li>
            <li>
              <a href={`/api/results/${result.jobId}/files/overlays/overlay_001.png`} rel="noreferrer" target="_blank">
                Download overlay image
              </a>
            </li>
            <li>
              <a href={`/api/results/${result.jobId}/files/overlays/masks/mask_001.png`} rel="noreferrer" target="_blank">
                Download segmentation mask (PNG)
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
