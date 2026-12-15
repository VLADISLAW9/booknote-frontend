import { useMediaQuery } from '@siberiacancode/reactuse';
import { use, useState } from 'react';

import { InstallContext } from '@/src/components/Provider';

export const useInstallAppButton = () => {
  const installation = use(InstallContext);
  const standalone = useMediaQuery('(display-mode: standalone)');
  const [instructions, setInstructions] = useState<'browser' | 'ios'>();
  if (!installation) throw new Error('InstallProvider is missing');

  const onInstall = async () => {
    if (await installation.functions.install()) return;
    const isAppleMobile =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setInstructions(isAppleMobile ? 'ios' : 'browser');
  };

  const onOpenChange = (open: boolean) => {
    if (!open) setInstructions(undefined);
  };

  return {
    state: { installed: standalone || installation.state.installed, instructions },
    functions: { onInstall, onOpenChange }
  };
};
