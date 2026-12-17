export type FieldErrors<T> = Partial<Record<keyof T, string>>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = <T extends object>(e: FieldErrors<T>) => Object.fromEntries(Object.entries(e).filter(([, v]) => v)) as FieldErrors<T>;

export const validateLogin = (v: { email: string; password: string }) =>
  clean<typeof v>({
    email: EMAIL.test(v.email.trim()) ? undefined : 'Enter a valid email address',
    password: v.password ? undefined : 'Enter your password'
  });

export const validateRegister = (v: { restaurant_name: string; name: string; email: string; password: string; phone: string }) =>
  clean<typeof v>({
    restaurant_name: v.restaurant_name.trim().length >= 2 ? undefined : 'Enter your restaurant name',
    name: v.name.trim().length >= 2 ? undefined : 'Enter your name',
    email: EMAIL.test(v.email.trim()) ? undefined : 'Enter a valid email address',
    password: v.password.length >= 6 ? undefined : 'Use at least 6 characters',
    phone: !v.phone || /^[+\d][\d\s-]{6,19}$/.test(v.phone.trim()) ? undefined : 'Enter a valid phone number'
  });
