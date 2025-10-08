import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Layout } from '../../components/Layout';
import { ObservationPanel } from '../../components/ObservationPanel';
import { ResultSummary, AnalysisResult } from '../../components/ResultSummary';

async function fetchResult(jobId: string) {
  const response = await axios.get(`/api/results/${jobId}`);
  return response.data as AnalysisResult;
}

export default function JobDetail() {
  const router = useRouter();
  const jobId = router.query.jobId as string | undefined;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => fetchResult(jobId as string),
    enabled: !!jobId,
    refetchInterval: (query) => (query.state.data ? false : 3000)
  });

  return (
    <Layout>
      <section style={{ display: 'grid', gap: '1.5rem' }}>
        <header>
          <h1 style={{ marginBottom: '0.25rem' }}>Job {jobId}</h1>
          <p style={{ color: '#8b949e' }}>Refresh to poll for completion.</p>
          <button
            type="button"
            onClick={() => refetch()}
            style={{
              marginTop: '0.5rem',
              background: '#1f6feb',
              color: '#fff',
              padding: '0.5rem 0.9rem',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Refresh
          </button>
        </header>
        {isLoading && <p>Loading analysis…</p>}
        {isError && <p style={{ color: '#ff7b72' }}>Result not ready yet.</p>}
        {data && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <ResultSummary result={data} />
            <ObservationPanel jobId={jobId as string} result={data} />
          </div>
        )}
      </section>
    </Layout>
  );
}
