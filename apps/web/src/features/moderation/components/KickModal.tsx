import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { showBulkResult } from '@/features/moderation/lib/resultToasts';
import { ReasonField } from '@/shared/components/ReasonField';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import styles from './KickModal.module.css';

interface KickModalProps extends ModalRenderProps {
  guildId: string;
  users: Person[];
}

const getText = (users: Person[]) => {
  if (users.length > 1) {
    return {
      title: intl.formatToPlainString(t.MEMBER_SAFETY_BULK_KICK_TITLE, { count: users.length }),
      subtitle: intl.string(t.MEMBER_SAFETY_BULK_KICK_BODY),
    };
  }

  return {
    title: intl.formatToPlainString(t.KICK_USER_FROM_SERVER, { user: users[0].username }),
    subtitle: intl.formatToPlainString(t.KICK_USER_BODY, { user: `@${getDisplayName(users[0])}` }),
  };
};

export const KickModal = ({ guildId, users, ...props }: KickModalProps) => {
  const [reason, setReason] = useState('');

  const isBulk = users.length > 1;

  const kick = () => {
    if (!isBulk) {
      // The modal closes without waiting, and nothing says when it didn't work.
      void client.moderation.kick(guildId, users[0].id, reason).catch(() => undefined);

      return;
    }

    const userIds = users.map((user) => user.id);

    return showBulkResult(client.moderation.kickMany(guildId, userIds, reason), {
      success: t.MEMBER_SAFETY_BULK_KICK_SUCCESS_TOAST,
      partial: t.MEMBER_SAFETY_BULK_KICK_PARTIAL_TOAST,
      failed: t.MEMBER_SAFETY_BULK_KICK_FAILED_TOAST,
    });
  };

  const reasonField = <ReasonField label={intl.string(t.FORM_LABEL_REASON_KICK)} value={reason} onChange={setReason} />;

  return (
    <FormModal
      {...props}
      {...getText(users)}
      focusesSubmit
      submitText={intl.string(t.KICK)}
      submitVariant="critical-primary"
      onSubmit={kick}
      role={isBulk ? undefined : 'alertdialog'}
      input={isBulk ? reasonField : undefined}
    >
      {!isBulk && <div className={styles.single}>{reasonField}</div>}
    </FormModal>
  );
};
