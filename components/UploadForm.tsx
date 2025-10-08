import { useState } from 'react';
import axios from 'axios';

interface UploadFormProps {
  onSubmitted(jobId: string): void;
}

export function UploadForm({ onSubmitted }: UploadFormProps) {
  const [files, setFiles] = useState<FileList | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!files || files.length === 0) {
      setError('Select one or more TIFF/JPG images.');
      return;
    }

    const formData = new FormData();
    Array.from(files).forEach((file) => formData.append('files', file));

    try {
      setSubmitting(true);
      setError(null);
      const response = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onSubmitted(response.data.jobId);
    } catch (err) {
      setError('Upload failed. Check server logs for details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: '1rem', maxWidth: '540px' }}>
      <label style={{ display: 'grid', gap: '0.5rem' }}>
        <span style={{ fontWeight: 500 }}>Upload TIFF/JPEG stack</span>
        <input
          type="file"
          name="files"
          accept=".tif,.tiff,.jpg,.jpeg"
          multiple
          onChange={(event) => setFiles(event.target.files)}
          style={{ padding: '0.75rem', background: '#161b22', border: '1px solid #30363d', borderRadius: '0.5rem' }}
        />
      </label>
      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          background: '#1f6feb',
          color: '#fff',
          padding: '0.8rem 1.2rem',
          border: 'none',
          borderRadius: '0.5rem',
          cursor: isSubmitting ? 'not-allowed' : 'pointer',
          fontWeight: 600
        }}
      >
        {isSubmitting ? 'Uploading…' : 'Start Analysis'}
      </button>
      {error && <span style={{ color: '#ff7b72' }}>{error}</span>}
    </form>
  );
}
