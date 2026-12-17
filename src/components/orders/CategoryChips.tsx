
import type { CategoryFilter } from '@/lib/menu';
import { cn } from '@/lib/cn';

interface Props {
  chips: { id: CategoryFilter; label: string; count: number }[];
  active: CategoryFilter;
  onChange: (id: CategoryFilter) => void;
}

export function CategoryChips({ chips, active, onChange }: Props) {
  return (
    <div className="mb-[6px] -mx-1 overflow-x-auto overscroll-x-contain scrollbar-hide">
      <div className="flex w-max min-w-full flex-nowrap gap-[7px] px-1 pb-1">
        {chips.map((c) => {
          const on = c.id === active;

          return (
            <button
              key={String(c.id)}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(c.id)}
              className={cn(
                'shrink-0 rounded-full border px-[15px] py-[7px] font-semibold whitespace-nowrap',
                on
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-white text-mute'
              )}
            >
              {c.label}
              <small className="ml-[5px] font-medium opacity-70">
                {c.count}
              </small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
