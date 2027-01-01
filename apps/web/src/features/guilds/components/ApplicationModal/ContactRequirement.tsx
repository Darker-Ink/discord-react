import { intl, t } from '@discord/i18n';
import { Button, EnvelopeIcon, MobilePhoneIcon, Text, Tooltip } from 'discord-mana';
import { useEffect, useState } from 'react';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './ContactRequirement.module.css';

export type ContactMethod = 'email' | 'phone';

/** After that it can be sent again. */
const SENT_TEXT_TIME = 2000;

interface ContactRequirementProps {
  method: ContactMethod;
  isPreview: boolean;
  onVerifyPhone?: () => void;
}

/** Asks for a verified email or phone number. */
export const ContactRequirement = ({ method, isPreview, onVerifyPhone }: ContactRequirementProps) => {
  const [wasSent, setWasSent] = useState(false);
  const [showsSent, setShowsSent] = useState(false);

  const { submit: sendEmail, isPending } = useSubmit(client.account.resendVerificationEmail, () => {
    setWasSent(true);
    setShowsSent(true);
  });

  useEffect(() => {
    if (!showsSent) {
      return;
    }

    const timeout = setTimeout(() => setShowsSent(false), SENT_TEXT_TIME);

    return () => clearTimeout(timeout);
  }, [showsSent]);

  const isEmail = method === 'email';
  const Icon = isEmail ? EnvelopeIcon : MobilePhoneIcon;

  return (
    <div className={styles.requirement}>
      <div className={styles.box}>
        <Icon className={styles.icon} size="refresh_sm" color="var(--interactive-text-default)" />

        <Text className={styles.text} variant="body-md/normal">
          {isEmail
            ? intl.string(t.MEMBER_VERIFICATION_FORM_ITEM_EMAIL_VERIFICATION_LABEL)
            : intl.string(t.MEMBER_VERIFICATION_FORM_ITEM_PHONE_VERIFICATION_LABEL)}
        </Text>

        {showsSent ? (
          <Text className={styles.sent} variant="body-sm/normal" color="text-feedback-positive">
            {intl.string(t.MEMBER_VERIFICATION_EMAIL_VERIFICATION_EMAIL_SENT)}
          </Text>
        ) : (
          <Tooltip
            text={isPreview ? intl.string(t.MEMBER_VERIFICATION_VERIFICATION_FIELD_SETTINGS_TOOLTIP) : null}
            asContainer
            tag="div"
          >
            <Button
              variant="primary"
              size="sm"
              text={wasSent ? intl.string(t.RESEND_EMAIL_SHORT) : intl.string(t.VERIFY)}
              disabled={isPreview}
              loading={isPending}
              onClick={() => (isEmail ? void sendEmail() : onVerifyPhone?.())}
            />
          </Tooltip>
        )}
      </div>

      <Text variant="body-xs/normal" color="text-default">
        {intl.string(t.MEMBER_VERIFICATION_MODAL_PRIVACY_DESCRIPTION)}
      </Text>
    </div>
  );
};
