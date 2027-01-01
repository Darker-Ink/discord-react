import type { MfaChallenge, MfaMethod } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Slide, Slides } from 'discord-mana';
import { useState } from 'react';
import { useSmsCode } from '@/features/auth/hooks/useSmsCode';
import { AuthBox } from './AuthBox';
import { BackupCodeWarning } from './BackupCodeWarning';
import { MfaCodeForm } from './MfaCodeForm';
import { MfaHeader } from './MfaHeader';
import { MfaMethodList } from './MfaMethodList';

const LIST = 'list';
const BACKUP_WARNING = 'backup-warning';

type SlideId = MfaMethod | typeof LIST | typeof BACKUP_WARNING;

/** Backup codes come with a warning first. */
const getFirstSlide = (method: MfaMethod | undefined): SlideId => {
  return method === 'backup' ? BACKUP_WARNING : (method ?? LIST);
};

interface MfaFormProps {
  challenge: MfaChallenge;
  onSubmit: (method: MfaMethod, code: string) => Promise<void>;
  onCancel: () => void;
}

export const MfaForm = ({ challenge, onSubmit, onCancel }: MfaFormProps) => {
  const { methods } = challenge;
  const [slide, setSlide] = useState(() => getFirstSlide(methods[0]));

  // The last one that finished moving in.
  const [readySlide, setReadySlide] = useState<string>(slide);

  const sms = useSmsCode(challenge, slide === 'sms');
  const openList = methods.length > 1 ? () => setSlide(LIST) : undefined;

  return (
    <AuthBox withoutPadding>
      <Slides width={480} activeSlide={slide} onSlideReady={setReadySlide}>
        <Slide id={LIST}>
          <MfaHeader subtitle={intl.string(t.MFA_V2_SELECT_HEADER)} onClose={onCancel} />
          <MfaMethodList methods={methods} onSelect={(method) => setSlide(getFirstSlide(method))} />
        </Slide>

        <Slide id={BACKUP_WARNING}>
          <MfaHeader subtitle={intl.string(t.MFA_V2_BACKUP_ACK_SUBHEADER)} onClose={onCancel} />
          <BackupCodeWarning onContinue={() => setSlide('backup')} onOpenList={openList} />
        </Slide>

        {methods.map((method) => (
          <Slide key={method} id={method}>
            <MfaHeader subtitle={method === 'sms' ? sms.status : null} onClose={onCancel} />

            <MfaCodeForm
              method={method}
              sms={method === 'sms' ? sms : undefined}
              isReady={readySlide === method}
              onSubmit={(code) => onSubmit(method, code)}
              onOpenList={openList}
            />
          </Slide>
        ))}
      </Slides>
    </AuthBox>
  );
};
