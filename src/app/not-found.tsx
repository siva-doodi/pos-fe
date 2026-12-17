import Link from 'next/link';
import { ErrorState } from '@/components/ui/ErrorState';
export default function NotFound() {
  return (
    <ErrorState title="Page not found" message="The page you are looking for does not exist.">
      <Link href="/" className="rounded-[10px] bg-g px-5 py-2 font-semibold text-white">Go to POS</Link>
    </ErrorState>
  );
}
