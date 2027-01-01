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

export type HCaptchaStatus = 'loading' | 'shown' | 'puzzle';

/** Put the ref on an empty element. */
export const useHCaptcha = ({ challenge, theme, onSolve, onCancel }: HCaptchaHookOptions) => {
  const [status, setStatus] = useState<HCaptchaStatus>('loading');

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

      const execute = () => {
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
        'open-callback': () => setStatus('puzzle'),
        'close-callback': () => (invisible ? callbacks.current.onCancel() : setStatus('shown')),
        'expired-callback': execute,
        'error-callback': execute,
      });

      remove = () => hCaptcha.remove(id);

      if (!invisible) {
        setStatus('shown');
      }

      execute();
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

  return { containerRef, status };
};
