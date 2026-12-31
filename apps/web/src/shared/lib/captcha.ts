import type { CaptchaChallenge, CaptchaHandler } from '@discord-react/core';
import { createStore } from 'zustand/vanilla';

export interface CaptchaRequest {
  challenge: CaptchaChallenge;

  /** Pass null when the user closes it. */
  resolve: (solution: string | null) => void;
}

/** The captcha that has to be shown to the user, if there is one. */
export const captchaStore = createStore<{ request: CaptchaRequest | null }>(() => ({ request: null }));

const show: CaptchaHandler = (challenge) => {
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

let last: Promise<unknown> = Promise.resolve();

/** Only one fits on the screen, so the others wait. */
export const requestCaptcha: CaptchaHandler = (challenge) => {
  const solution = last.then(() => show(challenge));

  last = solution;

  return solution;
};
