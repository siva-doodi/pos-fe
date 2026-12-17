
import type { DiningTable } from '@/types/api';
import { cn } from '@/lib/cn';

interface Props {
  tables: DiningTable[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

export function TablePicker({ tables, selectedId, onSelect }: Props) {
  return (
    <>
      <div className="mb-[7px] text-[11px] font-bold tracking-[.09em] text-mute">
        TABLE
      </div>

      <div className="mb-[14px] -mx-1 overflow-x-auto overscroll-x-contain scrollbar-hide">
        <div className="flex w-max min-w-full flex-nowrap gap-[7px] px-1 pb-1">
          {tables.map((t) => {
            const on = t.id === selectedId;
            const busy = t.item_count > 0;

            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={on}
                onClick={() => onSelect(t.id)}
                className={cn(
                  'shrink-0 rounded-[11px] border px-[14px] py-[6px] text-center font-bold leading-[1.2] whitespace-nowrap',
                  on
                    ? 'border-g bg-g text-white'
                    : busy
                      ? 'border-gb bg-gl'
                      : 'border-line bg-white'
                )}
              >
                {t.name}

                <small
                  className={cn(
                    'block text-[10px]',
                    on
                      ? 'font-medium text-[#c9f3e0]'
                      : busy
                        ? 'font-semibold text-g'
                        : 'font-medium text-mute'
                  )}
                >
                  {busy ? `${t.item_count} items` : 'Free'}
                </small>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
