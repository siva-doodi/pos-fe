// DishCard.tsx
import type { MenuItem } from '@/types/api';
import { cn } from '@/lib/cn';
import { formatPrice } from '@/lib/format';

interface Props {
  dish: MenuItem; qty: number; currency: string;
  onAdd: () => void; onIncrease: () => void; onDecrease: () => void;
}

export function DishCard({ dish, qty, currency, onAdd, onIncrease, onDecrease }: Props) {
  const inCart = qty > 0;
  const soldOut = !dish.is_available;
  return (
    <div
      role="button"
      tabIndex={soldOut ? -1 : 0}
      aria-disabled={soldOut}
      aria-label={`Add ${dish.name}`}
      onClick={() => { if (!soldOut) onAdd(); }}
      onKeyDown={(e) => { if (!soldOut && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onAdd(); } }}
      className={cn(
        'flex min-w-0 cursor-pointer select-none flex-col justify-between gap-[5px] rounded-[10px] border bg-white px-[9px] py-2 transition duration-150 active:scale-[.97]',
        inCart ? 'border-g bg-[#f4fcf8]' : 'border-line hover:border-gb',
        soldOut && 'cursor-not-allowed opacity-50 active:scale-100'
      )}
    >
      <h3 className="line-clamp-2 min-h-[30px] text-[12px] font-semibold leading-[1.25]">{dish.name}</h3>

      <div className="flex h-5 items-center justify-between gap-1">
        <div className="flex min-w-0 items-center gap-[5px]">
          <span
            title={dish.is_veg ? 'Veg' : 'Non-veg'}
            className={cn('grid h-[11px] w-[11px] shrink-0 place-items-center rounded-[2px] border-[1.5px]', dish.is_veg ? 'border-g' : 'border-danger')}
          >
            <span className={cn('h-[4px] w-[4px] rounded-full', dish.is_veg ? 'bg-g' : 'bg-danger')} />
          </span>
          <b className="truncate text-[12.5px] font-extrabold">{formatPrice(dish.price, currency)}</b>
        </div>

        {soldOut ? (
          <span className="text-[10px] font-semibold text-danger">Sold out</span>
        ) : inCart ? (
          <span className="flex h-5 shrink-0 items-center rounded-[6px] bg-g text-white">
            <button
              type="button"
              aria-label={`Remove one ${dish.name}`}
              onClick={(e) => { e.stopPropagation(); onDecrease(); }}
              className="grid h-5 w-[18px] place-items-center text-[14px] font-semibold leading-none"
            >−</button>
            <span className="min-w-[12px] text-center text-[11px] font-bold leading-none">{qty}</span>
            <button
              type="button"
              aria-label={`Add one more ${dish.name}`}
              onClick={(e) => { e.stopPropagation(); onIncrease(); }}
              className="grid h-5 w-[18px] place-items-center text-[14px] font-semibold leading-none"
            >+</button>
          </span>
        ) : (
          <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-[6px] bg-g text-[14px] font-semibold leading-none text-white">+</span>
        )}
      </div>
    </div>
  );
}