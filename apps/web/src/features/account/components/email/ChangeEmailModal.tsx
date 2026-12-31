import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { sendEmailCode, verifyEmailCode } from '@/features/account/lib/actions';
import { isScamReason, type EmailChangeReason, type EmailChangeStep } from '@/features/account/lib/emailChange';
import type { AccountUser } from '@/features/account/lib/types';
import { EmailChangedStep } from './EmailChangedStep';
import { EmailCodeModal } from './EmailCodeModal';
import { EmailReasonStep } from './EmailReasonStep';
import { EmailScamStep } from './EmailScamStep';
import { NewEmailStep } from './NewEmailStep';
import { VerifyOldEmailStep } from './VerifyOldEmailStep';

export interface ChangeEmailModalProps extends ModalRenderProps {
  user: AccountUser;

  /** A verified email starts with sending a code to it, others go right to the new one. */
  initialStep?: EmailChangeStep;
}

export const ChangeEmailModal = ({
  user,
  initialStep = user.verified ? 'start' : 'email',
  ...props
}: ChangeEmailModalProps) => {
  const [step, setStep] = useState(initialStep);
  const [reason, setReason] = useState<EmailChangeReason>();
  const [emailToken, setEmailToken] = useState<string>();
  const [newEmail, setNewEmail] = useState('');

  const isRisky = reason !== undefined && isScamReason(reason);

  switch (step) {
    case 'start':
      return <VerifyOldEmailStep {...props} email={user.email} onNext={() => setStep('code')} />;

    case 'code':
      return (
        <EmailCodeModal
          {...props}
          cancelText={null}
          onSubmit={async (code) => setEmailToken(await verifyEmailCode(code))}
          onResend={sendEmailCode}
          onSuccess={() => setStep('reason')}
        />
      );

    case 'reason':
      return (
        <EmailReasonStep
          {...props}
          reason={reason}
          onReasonChange={setReason}
          onNext={() => setStep(isRisky ? 'warning' : 'email')}
        />
      );

    case 'warning':
      return <EmailScamStep {...props} onNext={() => setStep('email')} />;

    case 'email':
      return (
        <NewEmailStep
          {...props}
          emailToken={emailToken}
          onBack={user.verified ? () => setStep(isRisky ? 'warning' : 'reason') : undefined}
          onTokenExpired={() => setStep('start')}
          onNext={(email) => {
            setNewEmail(email);
            setStep('done');
          }}
        />
      );

    case 'done':
      return <EmailChangedStep {...props} email={newEmail || user.email} />;
  }
};
