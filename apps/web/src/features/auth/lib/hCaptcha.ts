export interface HCaptchaOptions {
  sitekey: string;
  theme: 'dark' | 'light';
  size?: 'normal' | 'invisible';
  callback: (solution: string) => void;
  'open-callback': () => void;
  'close-callback': () => void;
  'expired-callback': () => void;
  'error-callback': (code: string) => void;
}

/** https://docs.hcaptcha.com/configuration#jsapi */
export interface HCaptcha {
  render: (container: HTMLElement, options: HCaptchaOptions) => string;
  setData: (id: string, data: { rqdata: string }) => void;
  execute: (id: string) => void;
  remove: (id: string) => void;
}

declare global {
  interface Window {
    hcaptcha?: HCaptcha;
    onHCaptchaLoad?: () => void;
  }
}

const SCRIPT_URL = 'https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off&onload=onHCaptchaLoad';

let loading: Promise<HCaptcha> | null = null;

const load = () => {
  return new Promise<HCaptcha>((resolve, reject) => {
    const script = document.createElement('script');

    window.onHCaptchaLoad = () => resolve(window.hcaptcha!);

    script.src = SCRIPT_URL;
    script.async = true;

    script.addEventListener('error', () => {
      script.remove();
      loading = null;
      reject(new Error("The captcha couldn't be loaded"));
    });

    document.head.append(script);
  });
};

/** Only asks hCaptcha for its script the first time a captcha is shown. */
export const loadHCaptcha = () => {
  loading ??= load();

  return loading;
};
