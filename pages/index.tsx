import { useRouter } from 'next/router';
import { Layout } from '../components/Layout';
import { UploadForm } from '../components/UploadForm';

export default function Home() {
  const router = useRouter();

  return (
    <Layout>
      <section style={{ display: 'grid', gap: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', margin: 0 }}>Analyze fluorescence stacks</h1>
          <p style={{ color: '#8b949e', marginTop: '0.5rem', maxWidth: '46ch' }}>
            Upload TIFF or JPEG folders to run watershed segmentation and dendrite skeletonization powered by our Python
            image-analysis worker. Results are stored per job and streamed back into this dashboard.
          </p>
        </div>
        <UploadForm
          onSubmitted={(jobId) => {
            router.push(`/jobs/${jobId}`);
          }}
        />
      </section>
    </Layout>
  );
}
