'use client';
// Last-resort boundary: replaces the root layout, so it brings its own <html>.
export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'grid', placeItems: 'center', minHeight: '100vh', background: '#f1f6f4', color: '#10231b' }}>
        <div style={{ textAlign: 'center', padding: 24 }}>
          <h2>Something went wrong</h2>
          <p>The app hit an unexpected error.</p>
          <button onClick={reset} style={{ padding: '10px 20px', borderRadius: 10, border: 0, background: '#0a8f5d', color: '#fff', fontWeight: 600 }}>Reload</button>
        </div>
      </body>
    </html>
  );
}
