import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'default' | 'primary' | 'dark';
const BASE = 'min-h-9 rounded-[10px] border px-2 py-[5px] text-[13px] font-semibold transition duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none';
const VARIANTS: Record<Variant, string> = {
  default: 'border-line bg-white hover:bg-bg',
  primary: 'border-0 bg-gradient-to-br from-[#17b97c] to-g2 text-[14px] text-white shadow-[0_6px_14px_rgba(10,143,93,.25)] hover:bg-none hover:bg-g2',
  dark: 'border-ink bg-ink text-white'
};
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant }
export function Button({ variant = 'default', className, type = 'button', ...rest }: Props) {
  return <button type={type} className={cn(BASE, VARIANTS[variant], className)} {...rest} />;
}
