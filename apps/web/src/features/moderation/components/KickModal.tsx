import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { showBulkResult } from '@/features/moderation/lib/resultToasts';
import { ReasonField } from '@/shared/components/ReasonField';
import { pluralize } from '@/shared/lib/pluralize';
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
      title: `Kick ${pluralize(users.length, 'member')}?`,
      subtitle:
        'They can rejoin with a new invite. Each kick is recorded in the audit log, and members you can’t kick are skipped.',
    };
  }

  return {
    title: `Kick ${users[0].username} from Server`,
    subtitle: `Are you sure you want to kick @${getDisplayName(users[0])} from the server? They will be able to rejoin again with a new invite.`,
  };
};

export const KickModal = ({ guildId, users, ...props }: KickModalProps) => {
  const [reason, setReason] = useState('');

  const isBulk = users.length > 1;

  const kick = () => {
    if (!isBulk) {
      return client.moderation.kick(guildId, users[0].id, reason);
    }

    const userIds = users.map((user) => user.id);

    return showBulkResult(client.moderation.kickMany(guildId, userIds, reason), {
      success: 'Kicked',
      failed: 'Kick failed',
    });
  };

  const reasonField = <ReasonField label={intl.string(t.FORM_LABEL_REASON_KICK)} value={reason} onChange={setReason} />;

  return (
    <FormModal
      {...props}
      {...getText(users)}
      focusesSubmit
      submitText="Kick"
      submitVariant="critical-primary"
      onSubmit={kick}
      input={isBulk && reasonField}
    >
      {!isBulk && <div className={styles.single}>{reasonField}</div>}
    </FormModal>
  );
};
