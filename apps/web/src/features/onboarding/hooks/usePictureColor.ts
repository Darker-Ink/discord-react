import { useEffect, useState } from 'react';
import { getPictureColor } from '@/features/onboarding/lib/getPictureColor';

/** The main color of a picture, once it has loaded. */
export const usePictureColor = (url: string | null) => {
  const [color, setColor] = useState<string | null>(null);

  useEffect(() => {
    if (!url) {
      return;
    }

    let isCurrent = true;

    getPictureColor(url).then(
      (found) => isCurrent && setColor(found),
      () => undefined,
    );

    return () => {
      isCurrent = false;
    };
  }, [url]);

  return color;
};
