import { closeModal, openModal, VerificationLayer } from 'discord-mana';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { captchaStore } from '@/shared/lib/captcha';
import { CaptchaModal } from './CaptchaModal';

/** Shows the captchas that Discord asks for. Every request can get one, so it has to be mounted once for the whole app. */
export const CaptchaHost = () => {
  const request = useStore(captchaStore, (state) => state.request);

  useEffect(() => {
    if (!request) {
      return;
    }

    const key = openModal((props) => <CaptchaModal {...props} request={request} />, {
      Layer: VerificationLayer,
      stackingBehavior: 'stack',

      // While it fades out it would take the focus back from what the answer opens, like the two-factor code.
      instant: true,

      onCloseRequest: () => request.resolve(null),
    });

    return () => {
      closeModal(key);
    };
  }, [request]);

  return null;
};
