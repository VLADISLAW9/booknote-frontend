import type { IScannerControls } from '@zxing/browser';

import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { isBookIsbn } from '../../BookForm/constants';

interface UseBookScannerParams {
  onScan: (isbn: string) => void;
}

export const useBookScanner = ({ onScan }: UseBookScannerParams) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [message, setMessage] = useState('Наведите камеру на штрихкод на обороте книги');
  const handleScan = useEffectEvent(onScan);

  useEffect(() => {
    let disposed = false;
    let stream: MediaStream | undefined;
    let controls: IScannerControls | undefined;

    const stop = () => {
      controls?.stop();
      stream?.getTracks().forEach((track) => track.stop());
    };

    const start = async () => {
      const { BrowserMultiFormatOneDReader, BarcodeFormat } = await import('@zxing/browser');

      if (disposed) return;
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
        audio: false
      });

      if (disposed || !videoRef.current) return stop();
      const reader = new BrowserMultiFormatOneDReader();

      controls = await reader.decodeFromStream(stream, videoRef.current, (result, _, scanner) => {
        if (disposed || !result) return;
        const isbn = result.getText();
        if (result.getBarcodeFormat() !== BarcodeFormat.EAN_13 || !isBookIsbn(isbn)) {
          setMessage('Нужен книжный штрихкод с номером 978 или 979');
          return;
        }
        disposed = true;
        scanner.stop();
        handleScan(isbn);
      });
      if (disposed) stop();
    };
    void start().catch(() => {
      stop();
      if (!disposed)
        setMessage(
          window.isSecureContext
            ? 'Не удалось открыть камеру. Разрешите доступ к камере в браузере.'
            : 'Для доступа к камере откройте сайт через HTTPS.'
        );
    });
    return () => {
      disposed = true;
      stop();
    };
  }, []);

  return { refs: { video: videoRef }, state: { message } };
};
