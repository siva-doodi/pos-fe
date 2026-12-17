import type { CategoryFilter } from '@/lib/menu';
import { cn } from '@/lib/cn';
interface Props { chips: { id: CategoryFilter; label: string; count: number }[]; active: CategoryFilter; onChange: (id: CategoryFilter) => void }
export function CategoryChips({ chips, active, onChange }: Props) {
  return (
    <div className="mb-[6px] flex flex-wrap gap-[7px]">
      {chips.map((c) => {
        const on = c.id === active;
        return (
          <button key={String(c.id)} type="button" aria-pressed={on} onClick={() => onChange(c.id)}
            className={cn('rounded-full border px-[15px] py-[7px] font-semibold', on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-mute')}>
            {c.label}<small className="ml-[5px] font-medium opacity-70">{c.count}</small>
          </button>
        );
      })}
    </div>
  );
}
