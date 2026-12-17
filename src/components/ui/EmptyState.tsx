import type { ReactNode } from 'react';
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto my-12 max-w-[460px] rounded-[20px] border border-dashed border-gb bg-white p-6 text-center">
      <h2 className="text-[18px] font-extrabold">{title}</h2>
      {children && <div className="mt-2 text-mute">{children}</div>}
    </div>
  );
}
