'use client';
import { useRouter } from 'next/navigation';
import { ErrorState } from '@/components/ui/ErrorState';
import { Button } from '@/components/ui/Button';
/** Shown when the server could not load a page's data (API down, forbidden...). */
export function LoadError({ message }: { message: string }) {
  const router = useRouter();
  return (
    <ErrorState title="Could not load this page" message={message}>
      <Button variant="primary" className="px-5" onClick={() => router.refresh()}>Try again</Button>
    </ErrorState>
  );
}
