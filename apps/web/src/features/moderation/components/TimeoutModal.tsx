import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { Anchor, Heading, Stack, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { showBulkResult, showFailure } from '@/features/moderation/lib/resultToasts';
import { DEFAULT_TIMEOUT, TIMEOUT_ARTICLE } from '@/features/moderation/lib/timeoutDurations';
import { ReasonField } from '@/shared/components/ReasonField';
import { helpArticle } from '@/shared/lib/helpArticle';
import { pluralize } from '@/shared/lib/pluralize';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { client } from '@/shared/lib/client';
import { TimeoutDurationPicker } from './TimeoutDurationPicker';

interface TimeoutModalProps extends ModalRenderProps {
  guildId: string;
  users: Person[];
}

export const TimeoutModal = ({ guildId, users, ...props }: TimeoutModalProps) => {
  const [seconds, setSeconds] = useState(DEFAULT_TIMEOUT);
  const [reason, setReason] = useState('');

  const isBulk = users.length > 1;
  const name = isBulk ? pluralize(users.length, 'member') : getDisplayName(users[0]);

  const timeOut = async () => {
    if (!isBulk) {
      await client.moderation.timeOut(guildId, users[0].id, seconds, reason);
      showToast({ text: `${name} Timed Out`, variant: 'success' });

      return;
    }

    const userIds = users.map((user) => user.id);

    await showBulkResult(client.moderation.timeOutMany(guildId, userIds, seconds, reason), {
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
      focusesSubmit={isBulk}
      submitText="Timeout"
      onError={showFailure}
      onSubmit={timeOut}
    >
      <Stack gap={isBulk ? 12 : 16}>
        <TimeoutDurationPicker value={seconds} onChange={setSeconds} />

        <Stack gap={8}>
          {!isBulk && <Heading variant="heading-xs/semibold">Reason</Heading>}

          <ReasonField
            label={isBulk ? 'Reason' : undefined}
            aria-label={isBulk ? undefined : 'Reason'}
            rows={4}
            placeholder={intl.string(t.GUILD_COMMUNICATION_DISABLED_REASON_PLACEHOLDER)}
            value={reason}
            onChange={setReason}
          />
        </Stack>
      </Stack>
    </FormModal>
  );
};
