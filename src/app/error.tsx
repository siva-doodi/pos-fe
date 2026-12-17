'use client';
import { useEffect } from 'react';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <ErrorState title="Something went wrong" message="An unexpected error happened. You can try again, and if it keeps happening please contact support.">
      <Button variant="primary" className="px-5" onClick={reset}>Try again</Button>
    </ErrorState>
  );
}
