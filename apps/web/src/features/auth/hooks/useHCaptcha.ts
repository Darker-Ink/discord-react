import type { CaptchaChallenge } from '@discord-react/core';
import { useEffect, useRef, useState } from 'react';
import { loadHCaptcha, type HCaptcha, type HCaptchaOptions } from '@/features/auth/lib/hCaptcha';

export interface HCaptchaHookOptions {
  challenge: CaptchaChallenge;
  theme: HCaptchaOptions['theme'];
  onSolve: (solution: string) => void;

  /** The user closed the puzzle of an invisible captcha, so nothing is left to click on. */
  onCancel: () => void;
}

/** Put the ref on an empty element. */
export const useHCaptcha = ({ challenge, theme, onSolve, onCancel }: HCaptchaHookOptions) => {
  const [isPuzzleOpen, setIsPuzzleOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onSolve, onCancel });

  useEffect(() => {
    callbacks.current = { onSolve, onCancel };
  });

  useEffect(() => {
    let isGone = false;
    let remove: (() => void) | undefined;

    const start = (hCaptcha: HCaptcha, element: HTMLElement) => {
      const { siteKey, data, invisible } = challenge;

      const prepare = () => {
        if (data) {
          hCaptcha.setData(id, { rqdata: data });
        }

        if (invisible) {
          hCaptcha.execute(id);
        }
      };

      const id = hCaptcha.render(element, {
        sitekey: siteKey ?? '',
        theme,
        size: invisible ? 'invisible' : 'normal',
        callback: (solution) => callbacks.current.onSolve(solution),
        'open-callback': () => setIsPuzzleOpen(true),

        'close-callback': () => {
          setIsPuzzleOpen(false);

          if (invisible) {
            callbacks.current.onCancel();
          } else {
            prepare();
          }
        },

        'error-callback': prepare,
      });

      remove = () => hCaptcha.remove(id);
      prepare();
    };

    loadHCaptcha()
      .then((hCaptcha) => {
        if (!isGone && containerRef.current) {
          start(hCaptcha, containerRef.current);
        }
      })
      .catch(() => undefined);

    return () => {
      isGone = true;
      remove?.();
    };
  }, [challenge, theme]);

  return { containerRef, isPuzzleOpen };
};
