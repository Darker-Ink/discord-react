import { useEffect, useState } from 'react';
import { errorMessage } from '@/features/modals';
import { decodeAudio } from '@/features/server-settings/lib/audio';

interface DecodedAudio {
  url: string;
  audio?: AudioBuffer;
  error?: string;
}

const load = async (url: string): Promise<DecodedAudio> => {
  try {
    const response = await fetch(url);

    return { url, audio: await decodeAudio(await response.blob()) };
  } catch (error) {
    return { url, error: errorMessage(error) };
  }
};

/** Everything in a sound, for drawing and cutting it. Both are missing while it loads. */
export const useAudioBuffer = (url: string | undefined) => {
  const [decoded, setDecoded] = useState<DecodedAudio>();

  useEffect(() => {
    if (!url) {
      return;
    }

    let isCurrent = true;

    void load(url).then((result) => {
      if (isCurrent) {
        setDecoded(result);
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [url]);

  return decoded?.url === url ? { audio: decoded?.audio, error: decoded?.error } : {};
};
