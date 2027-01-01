import { useEffect, useState } from 'react';
import { loadTextFile, type TextFile } from '@/features/text-files/lib/loadTextFile';

interface LoadedFile {
  file: TextFile | null;
  hasFailed: boolean;
}

const LOADING: LoadedFile = { file: null, hasFailed: false };

/** Loads it when it's first shown. */
export const useTextFile = (url: string, contentType: string | undefined): LoadedFile => {
  const [loaded, setLoaded] = useState(LOADING);

  useEffect(() => {
    const controller = new AbortController();

    loadTextFile(url, contentType, controller.signal)
      .then((file) => setLoaded({ file, hasFailed: false }))
      .catch(() => {
        if (!controller.signal.aborted) {
          setLoaded({ file: null, hasFailed: true });
        }
      });

    return () => controller.abort();
  }, [url, contentType]);

  return loaded;
};
