import { useRouter } from 'next/navigation';
import { useForm } from '@/hooks/useForm';
import { api } from '@/services/client';
import { tokenStore } from '@/lib/auth/tokenStore';
import { validateRegister } from '@/lib/validators';
import { homeFor } from '@/lib/constants';

export function useRegisterForm() {
  const router = useRouter();
  return useForm({
    initial: { restaurant_name: '', name: '', email: '', password: '', phone: '' },
    validate: validateRegister,
    submit: async (v) => {
      const result = await api.auth.register({
        restaurant_name: v.restaurant_name.trim(), name: v.name.trim(), email: v.email.trim(),
        password: v.password, phone: v.phone.trim() || undefined
      });
      tokenStore.set(result.token);
      router.replace(result.user.role === 'owner' ? '/manage' : homeFor(result.user.role));
      router.refresh();
    },
    mapError: (e) => (e.status === 409 ? { field: { email: 'This email is already registered' } } : {})
  });
}
