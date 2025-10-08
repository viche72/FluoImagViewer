import Head from 'next/head';
import Link from 'next/link';
import { PropsWithChildren } from 'react';

export function Layout({ children }: PropsWithChildren) {
  return (
    <div style={{ minHeight: '100vh', background: '#0b0f19', color: '#e6edf3' }}>
      <Head>
        <title>Cell Analyzer</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <header style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #30363d' }}>
        <Link href="/">
          <span style={{ fontSize: '1.4rem', fontWeight: 600 }}>Cell Analyzer</span>
        </Link>
      </header>
      <main style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>{children}</main>
    </div>
  );
}
