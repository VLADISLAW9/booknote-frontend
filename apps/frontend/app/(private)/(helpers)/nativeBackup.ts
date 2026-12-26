import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export const clearBackups = async () => {
  await Filesystem.rmdir({ directory: Directory.Cache, path: 'backups', recursive: true }).catch(
    () => undefined
  );
};

export const shareBackup = async (name: string, data: string) => {
  // Receivers can still read the file after the native share dialog closes.
  const path = `backups/${crypto.randomUUID()}/${name}`;
  const { uri } = await Filesystem.writeFile({
    path,
    data,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
    recursive: true
  });
  try {
    await Share.share({ title: 'Библиотека Booknote', files: [uri] });
  } catch (error) {
    await Filesystem.deleteFile({ directory: Directory.Cache, path }).catch(() => undefined);
    if (!(error instanceof Error && error.message === 'Share canceled')) throw error;
  }
};
