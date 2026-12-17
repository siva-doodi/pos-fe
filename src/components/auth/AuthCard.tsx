import type { ReactNode } from 'react';
export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <main className="grid min-h-[100dvh] place-items-center p-4">
      <div className="w-full max-w-[400px] rounded-[20px] border border-line bg-white p-6 shadow-[0_2px_8px_rgba(10,60,40,.07)]">
        <div className="mb-4 flex items-center gap-[10px] text-[19px] font-extrabold">
          <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-gradient-to-br from-[#17b97c] to-g2 text-[17px] text-white">P</span>
          Restaurant POS
        </div>
        <h1 className="text-[22px] font-extrabold">{title}</h1>
        <p className="mb-4 mt-1 text-mute">{subtitle}</p>
        {children}
        <p className="mt-4 text-center text-[13px] text-mute">{footer}</p>
      </div>
    </main>
  );
}
