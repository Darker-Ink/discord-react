import { useState } from 'react';
import { Anchor, Stack, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { timeOutMember, timeOutMembers } from '@/features/moderation/lib/actions';
import { showBulkResult } from '@/features/moderation/lib/bulkToast';
import { DEFAULT_TIMEOUT, TIMEOUT_ARTICLE } from '@/features/moderation/lib/timeoutDurations';
import { ReasonField } from '@/shared/components/ReasonField';
import { helpArticle } from '@/shared/lib/helpArticle';
import { pluralize } from '@/shared/lib/pluralize';
import { getDisplayName, type Person } from '@/shared/lib/userNames';
import { TimeoutDurationPicker } from './TimeoutDurationPicker';

interface TimeoutModalProps extends ModalRenderProps {
  guildId: string;
  users: Person[];
}

export const TimeoutModal = ({ guildId, users, ...props }: TimeoutModalProps) => {
  const [seconds, setSeconds] = useState(DEFAULT_TIMEOUT);
  const [reason, setReason] = useState('');

  const name = users.length > 1 ? pluralize(users.length, 'member') : getDisplayName(users[0]);

  const timeOut = async () => {
    if (users.length === 1) {
      await timeOutMember(guildId, users[0].id, seconds, reason);
      showToast({ text: `${name} Timed Out`, variant: 'success' });

      return;
    }

    const userIds = users.map((user) => user.id);

    await showBulkResult(users.length, timeOutMembers(guildId, userIds, seconds, reason), {
      success: 'Timed out',
      failed: 'Timeout failed',
    });
  };

  return (
    <FormModal
      {...props}
      title={`Timeout ${name}`}
      subtitle={
        <>
          Members who are in timeout are temporarily not allowed to chat or react in text channels. They are also not
          allowed to connect to voice or Stage channels.{' '}
          <Anchor href={helpArticle(TIMEOUT_ARTICLE)}>Learn more.</Anchor>
        </>
      }
      submitText="Timeout"
      onSubmit={timeOut}
    >
      <Stack gap={16}>
        <TimeoutDurationPicker value={seconds} onChange={setSeconds} />

        <ReasonField
          rows={4}
          placeholder="Enter a reason. This will only be visible in the Audit Log and will not be shown to the member."
          value={reason}
          onChange={setReason}
        />
      </Stack>
    </FormModal>
  );
};
