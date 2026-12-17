import type { ReactNode } from 'react';
export function ErrorState({ title, message, children }: { title: string; message: string; children?: ReactNode }) {
  return (
    <div className="mx-auto my-16 max-w-[420px] rounded-[20px] border border-line bg-white p-6 text-center shadow-[0_2px_8px_rgba(10,60,40,.07)]" role="alert">
      <h2 className="text-[18px] font-extrabold">{title}</h2>
      <p className="mt-2 text-mute">{message}</p>
      {children && <div className="mt-4 flex justify-center gap-2">{children}</div>}
    </div>
  );
}
