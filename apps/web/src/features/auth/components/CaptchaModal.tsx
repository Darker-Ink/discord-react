import { intl, t } from '@discord-react/intl';
import { ExpressiveModal, InlineNotice, type ModalRenderProps } from 'discord-mana';
import captchaUrl from '@/features/auth/assets/captcha.svg?url';
import type { CaptchaRequest } from '@/shared/lib/captcha';
import { HCaptchaWidget } from './HCaptchaWidget';

interface CaptchaModalProps extends ModalRenderProps {
  request: CaptchaRequest;
}

export const CaptchaModal = ({ request, transitionState, dismissable }: CaptchaModalProps) => {
  const { challenge, resolve } = request;
  const cancel = () => resolve(null);

  return (
    <ExpressiveModal
      transitionState={transitionState}
      dismissable={dismissable}
      onClose={cancel}
      size="sm"
      gradientColor="blue"
      graphic={{ type: 'image', src: captchaUrl }}
      title={intl.string(t.GENERIC_CAPTCHA_HEADER)}
      subtitle={intl.string(t.GENERIC_CAPTCHA_DESCRIPTION)}
    >
      {challenge.service === 'hcaptcha' ? (
        <HCaptchaWidget challenge={challenge} onSolve={resolve} onCancel={cancel} />
      ) : (
        <InlineNotice
          type="critical"
          message="Discord asked for a kind of captcha that can't be shown here. Try it again on discord.com."
        />
      )}
    </ExpressiveModal>
  );
};
