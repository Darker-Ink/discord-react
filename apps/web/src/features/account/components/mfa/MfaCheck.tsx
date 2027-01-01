import { useState, type ReactElement } from 'react';
import { intl, t } from '@discord-react/intl';
import { Slide, Slides, TextButton } from 'discord-mana';
import type { MfaChallenge } from '@/features/account/lib/mfa';
import type { MfaAnswer } from '@discord-react/core';
import styles from './MfaCheck.module.css';
import { MfaBackupWarning } from './MfaBackupWarning';
import { MfaCodeForm } from './MfaCodeForm';
import { MfaMethodPicker } from './MfaMethodPicker';
import { MfaSecurityKey } from './MfaSecurityKey';
import { MfaSmsForm } from './MfaSmsForm';
import type { MfaStepId, MfaStepProps } from './types';

export interface MfaCheckProps {
  challenge: MfaChallenge;

  /** What it throws is shown under the field. */
  onAnswer: (answer: MfaAnswer) => Promise<unknown>;

  onClose: () => void;

  /** For inside another screen, like the login: no title, and a link to go back. */
  isEmbedded?: boolean;
}

/** The steps of a multi-factor check: one for each way to answer, and a list to pick another one. */
export const MfaCheck = ({ challenge, onAnswer, onClose, isEmbedded = false }: MfaCheckProps) => {
  const [step, setStep] = useState<MfaStepId>(challenge.methods[0]?.type ?? 'list');
  const [readyStep, setReadyStep] = useState<string>(step);

  const createStep = (id: MfaStepId, render: (props: MfaStepProps) => ReactElement) => (
    <Slide key={id} id={id}>
      {render({ challenge, onAnswer, onClose, isEmbedded, onStepChange: setStep, isReady: readyStep === id })}
    </Slide>
  );

  return (
    <>
      <Slides activeSlide={step} width="100%" onSlideReady={setReadyStep}>
        {[
          createStep('list', (props) => <MfaMethodPicker {...props} />),
          createStep('webauthn', (props) => <MfaSecurityKey {...props} />),
          createStep('totp', (props) => <MfaCodeForm {...props} method="totp" />),
          createStep('sms', (props) => <MfaSmsForm {...props} />),
          createStep('backup', (props) => <MfaBackupWarning {...props} />),
          createStep('backupCode', (props) => <MfaCodeForm {...props} method="backup" />),
          createStep('password', (props) => <MfaCodeForm {...props} method="password" />),
        ]}
      </Slides>

      {isEmbedded && (
        <div className={styles.back}>
          <TextButton text={intl.string(t.NAV_GO_BACK)} textVariant="body-sm/medium" onClick={onClose} />
        </div>
      )}
    </>
  );
};
