export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="grid place-items-center py-24">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-gb border-t-g" />
    </div>
  );
}
