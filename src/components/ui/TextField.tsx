import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
interface Props extends InputHTMLAttributes<HTMLInputElement> { label: string; error?: string }
export function TextField({ label, error, id, className, ...rest }: Props) {
  const fieldId = id ?? `f-${rest.name}`;
  return (
    <div>
      <label htmlFor={fieldId} className="mb-1 block text-[12px] font-semibold text-mute">{label}</label>
      <input
        id={fieldId}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-err` : undefined}
        className={cn('h-[42px] w-full rounded-[11px] border bg-white px-3 outline-none transition focus:border-g focus:ring-2 focus:ring-g/20', error ? 'border-danger' : 'border-line', className)}
        {...rest}
      />
      {error && <p id={`${fieldId}-err`} className="mt-1 text-[12px] text-danger">{error}</p>}
    </div>
  );
}
