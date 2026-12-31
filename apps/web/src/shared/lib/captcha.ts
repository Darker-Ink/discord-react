import type { CaptchaChallenge, CaptchaHandler } from '@discord-react/core';
import { createStore } from 'zustand/vanilla';

export interface CaptchaRequest {
  challenge: CaptchaChallenge;

  /** Pass null when the user closes it. */
  resolve: (solution: string | null) => void;
}

/** The captcha that has to be shown to the user, if there is one. */
export const captchaStore = createStore<{ request: CaptchaRequest | null }>(() => ({ request: null }));

export const requestCaptcha: CaptchaHandler = (challenge) => {
  // Only one fits on the screen.
  captchaStore.getState().request?.resolve(null);

  return new Promise((resolve) => {
    captchaStore.setState({
      request: {
        challenge,

        resolve: (solution) => {
          captchaStore.setState({ request: null });
          resolve(solution);
        },
      },
    });
  });
};
