import { HelpArticle } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Heading, Stack, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { showBulkResult, showFailure } from '@/features/moderation/lib/resultToasts';
import { DEFAULT_TIMEOUT } from '@/features/moderation/lib/timeoutDurations';
import { ReasonField } from '@/shared/components/ReasonField';
import { helpArticle } from '@/shared/lib/helpArticle';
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
  const name = getDisplayName(users[0]);

  const reasonLabel = intl.string(t.GUILD_COMMUNICATION_DISABLED_REASON);

  const timeOut = async () => {
    if (!isBulk) {
      await client.moderation.timeOut(guildId, users[0].id, seconds, reason);

      showToast({
        text: intl.formatToPlainString(t.GUILD_COMMUNICATION_DISABLED_SUCCESS, { user: name }),
        variant: 'success',
      });

      return;
    }

    const userIds = users.map((user) => user.id);

    await showBulkResult(client.moderation.timeOutMany(guildId, userIds, seconds, reason), {
      success: t.MEMBER_SAFETY_BULK_TIMEOUT_SUCCESS_TOAST,
      partial: t.MEMBER_SAFETY_BULK_TIMEOUT_PARTIAL_TOAST,
      failed: t.MEMBER_SAFETY_BULK_TIMEOUT_FAILED_TOAST,
    });
  };

  return (
    <FormModal
      {...props}
      title={
        isBulk
          ? intl.formatToPlainString(t.MEMBER_SAFETY_BULK_TIMEOUT_TITLE, { count: users.length })
          : intl.formatToPlainString(t.DISABLE_GUILD_COMMUNICATION_FOR_USER, { user: name })
      }
      subtitle={intl.format(t.DISABLE_GUILD_COMMUNICATION_BODY_HEADER, {
        helpdeskArticle: helpArticle(HelpArticle.Timeouts),
      })}
      focusesSubmit={isBulk}
      submitText={intl.string(t.TIMEOUT_SUBMIT)}
      onError={showFailure}
      onSubmit={timeOut}
    >
      <Stack gap={isBulk ? 12 : 16}>
        <TimeoutDurationPicker value={seconds} onChange={setSeconds} />

        <Stack gap={8}>
          {!isBulk && <Heading variant="heading-xs/semibold">{reasonLabel}</Heading>}

          <ReasonField
            label={isBulk ? reasonLabel : undefined}
            aria-label={isBulk ? undefined : reasonLabel}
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
