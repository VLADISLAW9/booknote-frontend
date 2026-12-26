import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounceValue, useDisclosure } from '@siberiacancode/reactuse';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import type { PublicUserResponseDto } from '@/generated/api';

import { useOffline } from '@/app/(private)/(hooks)';
import { getApiAuthMeQueryKey, usePatchApiAuthMeMutation } from '@/generated/api';

import type { ProfileFormValues } from '../constants';

import { avatarUrlSchema, profileFormSchema } from '../constants';

export interface UseEditProfileButtonParams {
  user: PublicUserResponseDto;
}

export const useEditProfileButton = (params: UseEditProfileButtonParams) => {
  const router = useRouter();
  const client = useQueryClient();
  const { localNavigation } = useOffline();
  const dialog = useDisclosure();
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
    dialog.open();
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateProfile.mutateAsync({
        body: { name: values.name, avatarUrl: values.avatarUrl || null }
      });
      dialog.close();
      toast.success('Профиль сохранён');
      if (localNavigation) await client.invalidateQueries({ queryKey: [getApiAuthMeQueryKey] });
      else router.refresh();
    } catch {
      form.setError('root', {
        message: 'Не удалось сохранить профиль. Проверьте данные и повторите попытку.'
      });
    }
  });

  return {
    form,
    state: {
      open: dialog.opened,
      isPending: updateProfile.isPending,
      previewUrl: avatarPreview.success ? avatarPreview.data : null
    },
    functions: { openForm, onOpenChange: dialog.toggle, onSubmit }
  };
};
