import { Button } from '@/src/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/src/components/ui/dialog';

import { useBookScanner } from './hooks';

interface BookScannerProps {
  onClose: () => void;
  onScan: (isbn: string) => void;
}

export const BookScanner = ({ onScan, onClose }: BookScannerProps) => {
  const { refs, state } = useBookScanner({ onScan });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className='w-[calc(100%-2rem)] rounded-3xl'>
        <DialogTitle>Сканировать штрихкод</DialogTitle>
        <div className='relative overflow-hidden rounded-xl bg-black'>
          <video
            autoPlay
            muted
            playsInline
            ref={refs.video}
            aria-label='Камера сканера'
            className='aspect-video w-full object-cover'
          />
          <div
            aria-hidden
            className='absolute inset-x-[8%] inset-y-1/4 rounded-lg border-2 border-white/90 shadow-[0_0_0_100vmax_#0005]'
          />
        </div>
        <DialogDescription aria-live='polite'>{state.message}</DialogDescription>
        <Button type='button' variant='default' onClick={onClose}>
          Закрыть
        </Button>
      </DialogContent>
    </Dialog>
  );
};
