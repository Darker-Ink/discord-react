import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { kickMember, kickMembers } from '@/features/moderation/lib/actions';
import { showBulkResult } from '@/features/moderation/lib/bulkToast';
import { ReasonField } from '@/shared/components/ReasonField';
import { pluralize } from '@/shared/lib/pluralize';
import { getDisplayName, type Person } from '@/shared/lib/userNames';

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

  const kick = () => {
    if (users.length === 1) {
      return kickMember(guildId, users[0].id, reason);
    }

    const userIds = users.map((user) => user.id);

    return showBulkResult(users.length, kickMembers(guildId, userIds, reason), {
      success: 'Kicked',
      failed: 'Kick failed',
    });
  };

  return (
    <FormModal {...props} {...getText(users)} submitText="Kick" submitVariant="critical-primary" onSubmit={kick}>
      <ReasonField autoFocus label="Reason for Kick" value={reason} onChange={setReason} />
    </FormModal>
  );
};
