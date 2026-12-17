import { useRouter } from 'next/navigation';
import { useForm } from '@/hooks/useForm';
import { api } from '@/services/client';
import { tokenStore } from '@/lib/auth/tokenStore';
import { validateLogin } from '@/lib/validators';
import { homeFor } from '@/lib/constants';

export function useLoginForm() {
  const router = useRouter();
  return useForm({
    initial: { email: '', password: '' },
    validate: validateLogin,
    submit: async (v) => {
      const result = await api.auth.login({ email: v.email.trim(), password: v.password });
      tokenStore.set(result.token);
      router.replace(homeFor(result.user.role));
      router.refresh();
    }
  });
}
