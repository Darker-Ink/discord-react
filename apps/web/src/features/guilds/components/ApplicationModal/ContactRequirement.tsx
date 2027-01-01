import { Button, EnvelopeIcon, MobilePhoneIcon, Text, Tooltip } from 'discord-mana';
import { useState } from 'react';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './ContactRequirement.module.css';

export type ContactMethod = 'email' | 'phone';

interface ContactRequirementProps {
  method: ContactMethod;
  isPreview: boolean;
  onVerifyPhone?: () => void;
}

/** Asks for a verified email or phone number. */
export const ContactRequirement = ({ method, isPreview, onVerifyPhone }: ContactRequirementProps) => {
  const [isSent, setIsSent] = useState(false);

  const {
    submit: sendEmail,
    isPending,
    error,
  } = useSubmit(client.account.resendVerificationEmail, () => setIsSent(true));

  const isEmail = method === 'email';
  const Icon = isEmail ? EnvelopeIcon : MobilePhoneIcon;

  return (
    <div className={styles.requirement}>
      <div className={styles.box}>
        <Icon size="refresh_sm" color="var(--interactive-text-default)" />

        <Text className={styles.text} variant="body-md/normal">
          {isEmail ? 'Verify your email.' : 'Verify your phone number.'}
        </Text>

        {isSent && (
          <Text variant="body-sm/normal" color="text-feedback-positive">
            Email sent!
          </Text>
        )}

        <Tooltip
          text={isPreview ? 'New members will also be required to pass your verification level requirements.' : null}
          asContainer
          tag="div"
        >
          <Button
            variant="primary"
            size="sm"
            text={isSent ? 'Resend Email' : 'Verify'}
            disabled={isPreview}
            loading={isPending}
            onClick={() => (isEmail ? void sendEmail() : onVerifyPhone?.())}
          />
        </Tooltip>
      </div>

      <Text variant="body-xs/normal" color={error ? 'text-feedback-critical' : 'text-default'}>
        {error ?? 'Your email and phone number will not be shared with the community staff.'}
      </Text>
    </div>
  );
};
