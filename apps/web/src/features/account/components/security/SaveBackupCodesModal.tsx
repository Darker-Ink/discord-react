import { useState, type ReactNode } from 'react';
import { Button, Divider, Heading, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { downloadBackupCodes } from '@/features/account/lib/backupCodes';
import { continueWithoutBackup } from '@/features/account/lib/securityConfirms';
import { TWO_FACTOR_ARTICLE } from '@/features/account/lib/helpArticles';
import type { BackupCode } from '@/features/account/lib/mfa';
import type { AccountUser } from '@/features/account/lib/types';
import styles from './SaveBackupCodesModal.module.css';

export type NewMfaMethod = 'totp' | 'securityKey';

const TEXTS: Record<NewMfaMethod, { title: string; lostThing: string; warning: string }> = {
  totp: {
    title: '2FA is activated! 🎉',
    lostThing: 'authenticator',
    warning:
      "Are you sure you don't want to download your backup codes? Without them, you are at risk of losing your account permanently if you lose access to your authenticator app!",
  },

  securityKey: {
    title: 'Security key activated! 🎉',
    lostThing: 'security key',
    warning:
      "Are you sure you don't want to download your backup codes? Without them, you are at risk of losing your account permanently if you lose access to your security key!",
  },
};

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
  const { title, lostThing, warning } = TEXTS[method];

  const download = () => {
    downloadBackupCodes(codes, user.email);
    setIsSaved(true);
  };

  const close = () => {
    if (isSaved) {
      props.onClose();
    } else {
      void continueWithoutBackup.open({ warning, onConfirm: props.onClose });
    }
  };

  return (
    <Modal
      {...props}
      title={title}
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
            <Text variant="body-md/normal" color="text-muted">
              Skip passwords entirely. Sign in with your face, fingerprint, device PIN, or password manager for the
              ultimate convenience and security.
            </Text>

            <Text variant="body-md/normal" color="text-muted">
              <ExternalLink href={TWO_FACTOR_ARTICLE}>Learn more about Passkeys</ExternalLink>
            </Text>

            <Button variant="active" size="sm" text="Add a Passkey" onClick={onAddPasskey} />
          </Section>

          <Divider className={styles.divider} />
        </>
      )}

      <Section title="Download Backup Codes">
        <Text variant="body-md/normal" color="text-muted">
          Without your backup codes, you are at risk of <strong>losing your account permanently</strong> if you lose
          access to your {lostThing}! Save these somewhere safe on and off your device to reduce the risk of losing your
          account!
        </Text>

        <Button variant="active" size="sm" text="Download Backup Codes" onClick={download} />
      </Section>
    </Modal>
  );
};
