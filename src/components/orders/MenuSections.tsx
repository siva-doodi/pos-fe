// MenuSections.tsx
import { DishCard } from '@/components/orders/DishCard';
import type { MenuSection } from '@/lib/menu';
import type { MenuItem } from '@/types/api';

interface Props {
  sections: MenuSection[]; qtyByDish: Map<number, number>; currency: string;
  onChange: (dish: MenuItem, delta: number) => void;
}

export function MenuSections({ sections, qtyByDish, currency, onChange }: Props) {
  return (
    <div>
      {sections.map((s) => (
        <section key={s.id}>
          <div className="mb-2 mt-4 flex items-center gap-[10px]">
            <h3 className="text-[15px] font-extrabold">{s.title}</h3>
            <span className="h-px flex-1 bg-line" />
            <small className="text-[12px] font-medium text-mute">{s.count}</small>
          </div>
          <div className="grid grid-cols-6 gap-2 mob:grid-cols-2 mob:gap-[7px]">
            {s.dishes.map((d) => (
              <DishCard
                key={d.id}
                dish={d}
                qty={qtyByDish.get(d.id) ?? 0}
                currency={currency}
                onAdd={() => onChange(d, 1)}
                onIncrease={() => onChange(d, 1)}
                onDecrease={() => onChange(d, -1)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}