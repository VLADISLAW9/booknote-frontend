'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useDebounceValue } from '@siberiacancode/reactuse';
import { Pencil } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import type { PublicUserResponseDto } from '@/generated/api';

import { usePatchApiAuthMeMutation } from '@/generated/api';
import { FormInput } from '@/src/components/Field/FormInput';
import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/src/components/ui/dialog';

import { ProfileAvatar } from './ProfileAvatar';

const avatarUrlSchema = z.url({ protocol: /^https?$/i }).refine((value) => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return !url.username && !url.password;
});

const profileFormSchema = z.object({
  name: z.string().trim().min(1, 'Введите имя').max(100, 'Максимум 100 символов'),
  avatarUrl: z
    .string()
    .trim()
    .max(2048, 'Ссылка слишком длинная')
    .pipe(
      z.union([z.literal(''), avatarUrlSchema], {
        error: 'Введите ссылку с HTTP или HTTPS'
      })
    )
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface EditProfileButtonProps {
  user: PublicUserResponseDto;
}

export const EditProfileButton = ({ user }: EditProfileButtonProps) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const updateProfile = usePatchApiAuthMeMutation();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user.name, avatarUrl: user.avatarUrl ?? '' }
  });

  const avatarUrl = useWatch({ control: form.control, name: 'avatarUrl' }).trim();
  const previewUrl = useDebounceValue(avatarUrl, 350);
  const avatarPreview = avatarUrlSchema.safeParse(previewUrl);

  const openForm = () => {
    form.reset({ name: user.name, avatarUrl: user.avatarUrl ?? '' });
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

  return (
    <>
      <Button size='lg' type='button' onClick={openForm}>
        <Pencil aria-hidden='true' data-icon='inline-start' />
        <span className='text-base font-semibold'>Редактировать профиль</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          aria-describedby={undefined}
          className='max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto'
        >
          <DialogTitle>Редактировать профиль</DialogTitle>
          <form noValidate className='grid gap-4' onSubmit={onSubmit}>
            <div className='grid justify-items-center gap-2'>
              <ProfileAvatar size={88} url={avatarPreview.success ? avatarPreview.data : null} />
              <p className='text-sm text-muted'>Предпросмотр аватара</p>
            </div>
            <FormInput
              required
              control={form.control}
              disabled={updateProfile.isPending}
              label='Имя'
              name='name'
            />
            <FormInput
              control={form.control}
              disabled={updateProfile.isPending}
              label='Ссылка на аватар'
              name='avatarUrl'
              placeholder='https://…'
              type='url'
            />
            <p className='text-sm text-muted'>Оставьте ссылку пустой, чтобы убрать аватар.</p>
            {form.formState.errors.root?.message && (
              <p className='text-sm text-danger' role='alert'>
                {form.formState.errors.root.message}
              </p>
            )}
            <Button
              aria-busy={updateProfile.isPending}
              disabled={updateProfile.isPending}
              type='submit'
              variant='default'
            >
              Сохранить
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
