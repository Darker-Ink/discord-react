import { useState, type ReactNode } from 'react';
import { intl, t } from '@discord/i18n';
import { Button, Divider, Heading, Modal, Text, type ModalRenderProps } from 'discord-mana';
import { helpArticle } from '@/shared/lib/helpArticle';
import { downloadBackupCodes } from '@/features/account/lib/backupCodes';
import { continueWithoutBackup } from '@/features/account/lib/securityConfirms';
import { TWO_FACTOR_ARTICLE } from '@/features/account/lib/helpArticles';
import type { AccountUser } from '@/features/account/lib/types';
import type { BackupCode } from '@discord/core';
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
      subtitle={intl.format(t.TWO_FA_SETUP_SUCCESS_SHOULD_DO, {})}
      onClose={close}
    >
      {onAddPasskey && (
        <>
          <Section title={intl.string(t.PASSKEY_SETUP_CTA_TITLE)}>
            <Text className={styles.text} variant="body-md/normal" color="text-muted">
              {intl.string(t.PASSKEY_SETUP_CTA_DESCRIPTION)}
            </Text>

            <Text className={styles.text} variant="body-md/normal" color="text-muted">
              {intl.format(t.PASSKEY_MODAL_ONBOARDING_UPSELL_LEARN_MORE_LINK, {
                learnMoreLink: helpArticle(TWO_FACTOR_ARTICLE),
              })}
            </Text>

            <Button
              variant="active"
              size="sm"
              text={intl.string(t.PASSKEY_MODAL_ONBOARDING_UPSELL_REGISTER_TEXT)}
              onClick={onAddPasskey}
            />
          </Section>

          <Divider className={styles.divider} />
        </>
      )}

      <Section title={intl.string(t.TWO_FA_DOWNLOAD_CODES)}>
        <Text className={styles.text} variant="body-md/normal" color="text-muted">
          {intl.format(risk, {})}
        </Text>

        <Button variant="active" size="sm" text={intl.string(t.TWO_FA_DOWNLOAD_CODES)} onClick={download} />
      </Section>
    </Modal>
  );
};
