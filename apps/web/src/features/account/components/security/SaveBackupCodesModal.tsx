import { useState, type ReactNode } from 'react';
import { intl, t } from '@discord-react/intl';
import { Button, Divider, Heading, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { downloadBackupCodes } from '@/features/account/lib/backupCodes';
import { continueWithoutBackup } from '@/features/account/lib/securityConfirms';
import { TWO_FACTOR_ARTICLE } from '@/features/account/lib/helpArticles';
import type { AccountUser } from '@/features/account/lib/types';
import type { BackupCode } from '@discord-react/core';
import styles from './SaveBackupCodesModal.module.css';

export type NewMfaMethod = 'totp' | 'securityKey';

const TEXTS = {
  totp: {
    title: t.TWO_FA_SUCCESS_HEADER_MOBILE,
    risk: t.TWO_FA_BACKUP_CODES_WARNING,
    warning: t.TWO_FA_CONFIRM_BODY,
  },

  securityKey: {
    title: t.TWO_FA_SUCCESS_WEABAUTHN_HEADER_MOBILE,
    risk: t.TWO_FA_BACKUP_CODES_WEBAUTHN_WARNING,
    warning: t.TWO_FA_CONFIRM_WEBAUTHN_BODY,
  },
} satisfies Record<NewMfaMethod, unknown>;

export interface SaveBackupCodesModalProps extends ModalRenderProps {
  user: AccountUser;
  codes: BackupCode[];

  /** What was just turned on. */
  method: NewMfaMethod;

  /** Leave it out when there's a passkey already. */
  onAddPasskey?: () => void;
}

interface SectionProps {
  title: string;
  children: ReactNode;
}

const Section = ({ title, children }: SectionProps) => (
  <section className={styles.section}>
    <Heading variant="heading-sm/semibold">{title}</Heading>
    {children}
  </section>
);

/** Shown right after turning on two-factor authentication. Closing it without saving the codes asks if that's okay. */
export const SaveBackupCodesModal = ({ user, codes, method, onAddPasskey, ...props }: SaveBackupCodesModalProps) => {
  const [isSaved, setIsSaved] = useState(false);
  const { title, risk, warning } = TEXTS[method];

  const download = () => {
    downloadBackupCodes(codes, user.email);
    setIsSaved(true);
  };

  const close = () => {
    if (isSaved) {
      props.onClose();
    } else {
      void continueWithoutBackup.open({ warning: intl.string(warning), onConfirm: props.onClose });
    }
  };

  return (
    <Modal
      {...props}
      title={intl.string(title)}
      subtitle={
        <>
          Here is something you <strong>should do</strong>!
        </>
      }
      onClose={close}
    >
      {onAddPasskey && (
        <>
          <Section title="Add a Passkey">
            <Text className={styles.text} variant="body-md/normal" color="text-muted">
              {intl.string(t.PASSKEY_SETUP_CTA_DESCRIPTION)}
            </Text>

            <Text className={styles.text} variant="body-md/normal" color="text-muted">
              <ExternalLink href={TWO_FACTOR_ARTICLE}>Learn more about Passkeys</ExternalLink>
            </Text>

            <Button variant="active" size="sm" text="Add a Passkey" onClick={onAddPasskey} />
          </Section>

          <Divider className={styles.divider} />
        </>
      )}

      <Section title="Download Backup Codes">
        <Text className={styles.text} variant="body-md/normal" color="text-muted">
          {intl.format(risk, {})}
        </Text>

        <Button variant="active" size="sm" text="Download Backup Codes" onClick={download} />
      </Section>
    </Modal>
  );
};
