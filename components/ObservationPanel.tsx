import { useState } from 'react';
import axios from 'axios';
import type { AnalysisResult } from './ResultSummary';

interface ObservationPanelProps {
  jobId: string;
  result?: AnalysisResult;
}

export function ObservationPanel({ jobId, result }: ObservationPanelProps) {
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState<string>('');

  const requestObservation = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post(`/api/observations/${jobId}`, {
        metrics: result?.metrics ?? null
      });
      setText(response.data.observation);
    } catch (err) {
      setError('Unable to fetch observation. Confirm OPENAI_API_KEY.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={{ background: '#0f172a', padding: '1.5rem', borderRadius: '0.75rem', border: '1px solid #1e293b', display: 'grid', gap: '1rem' }}>
      <div>
        <h2 style={{ margin: 0 }}>AI Observation</h2>
        <p style={{ marginTop: '0.25rem', color: '#94a3b8' }}>
          Summaries are generated with OpenAI using the analysis metrics. Configure your API key in <code>.env.local</code>.
        </p>
      </div>
      <button
        type="button"
        onClick={requestObservation}
        disabled={isLoading}
        style={{
          background: '#10b981',
          color: '#0f172a',
          padding: '0.7rem 1.1rem',
          borderRadius: '0.5rem',
          border: 'none',
          cursor: isLoading ? 'not-allowed' : 'pointer',
          fontWeight: 600
        }}
      >
        {isLoading ? 'Requesting…' : 'Generate Observation'}
      </button>
      {error && <span style={{ color: '#f87171' }}>{error}</span>}
      {text && (
        <article style={{ background: '#1e293b', padding: '1rem', borderRadius: '0.5rem', whiteSpace: 'pre-wrap' }}>{text}</article>
      )}
    </section>
  );
}
