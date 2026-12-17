import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react';
import { normalizeError, type AppError } from '@/lib/errors';
import type { FieldErrors } from '@/lib/validators';

interface Config<T extends Record<string, string>> {
  initial: T;
  validate: (values: T) => FieldErrors<T>;
  submit: (values: T) => Promise<void>;
  /** Map a server error to a field error and/or form-level message. */
  mapError?: (error: AppError) => { field?: FieldErrors<T>; form?: string };
}

/** Generic form state: values, client validation, submit lifecycle, server error mapping. */
export function useForm<T extends Record<string, string>>({ initial, validate, submit, mapError }: Config<T>) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<FieldErrors<T>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const field = useCallback((name: keyof T & string) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }));
      setErrors((er) => ({ ...er, [name]: undefined }));
    }
  }), [values, errors]);

  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    const fe = validate(values);
    setErrors(fe);
    if (Object.keys(fe).length) return;
    setSubmitting(true);
    try {
      await submit(values);
      // keep "submitting" on: the page navigates away after success
    } catch (err) {
      const appError = normalizeError(err);
      const mapped = mapError?.(appError);
      if (mapped?.field) setErrors(mapped.field);
      setFormError(mapped?.form ?? (mapped?.field ? null : appError.message));
      setSubmitting(false);
    }
  }, [submitting, validate, values, submit, mapError]);

  return { field, handleSubmit, formError, submitting };
}
