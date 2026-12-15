import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounceValue } from '@siberiacancode/reactuse';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import type { PublicUserResponseDto } from '@/generated/api';

import { usePatchApiAuthMeMutation } from '@/generated/api';

import type { ProfileFormValues } from '../constants';

import { avatarUrlSchema, profileFormSchema } from '../constants';

export interface UseEditProfileButtonParams {
  user: PublicUserResponseDto;
}

export const useEditProfileButton = (params: UseEditProfileButtonParams) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const updateProfile = usePatchApiAuthMeMutation();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: params.user.name, avatarUrl: params.user.avatarUrl ?? '' }
  });

  const avatarUrl = useWatch({ control: form.control, name: 'avatarUrl' }).trim();
  const previewUrl = useDebounceValue(avatarUrl, 350);
  const avatarPreview = avatarUrlSchema.safeParse(previewUrl);

  const openForm = () => {
    form.reset({ name: params.user.name, avatarUrl: params.user.avatarUrl ?? '' });
    setOpen(true);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync({
        body: { name: values.name, avatarUrl: values.avatarUrl || null }
      });
      setOpen(false);
      router.refresh();
    } catch {
      form.setError('root', {
        message: 'Не удалось сохранить профиль. Проверьте данные и повторите попытку.'
      });
    }
  });

  return {
    form,
    state: {
      open,
      isPending: updateProfile.isPending,
      previewUrl: avatarPreview.success ? avatarPreview.data : null
    },
    functions: { openForm, setOpen, onSubmit }
  };
};
