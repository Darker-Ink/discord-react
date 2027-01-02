import { intl, t, type PlainMessage } from '@discord/i18n';
import { useState } from 'react';
import { CheckboxGroup, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import type { RaidOutcome } from '@discord/core';
import { client } from '@/shared/lib/client';

/** Discord takes one answer. The first one here that's checked is sent. */
const OUTCOMES: { label: PlainMessage; value: RaidOutcome }[] = [
  { label: t.GUILD_ANTIRAID_RESOLVE_REASON_LEGITIMATE_ACTIVITY, value: 'LEGITIMATE_ACTIVITY' },
  { label: t.GUILD_ANTIRAID_RESOLVE_REASON_DM_SPAM, value: 'DM_SPAM' },
  { label: t.GUILD_ANTIRAID_RESOLVE_REASON_JOIN_RAID, value: 'JOIN_RAID' },
  { label: t.GUILD_AUTOMOD_REPORT_RAID_FEEDBACK_OTHER, value: 'OTHER' },
];

interface ResolveRaidModalProps extends ModalRenderProps {
  guildId: string;

  /** The message with the alert, when it was seen. */
  messageId: string | null;
}

export const ResolveRaidModal = ({ guildId, messageId, ...modalProps }: ResolveRaidModalProps) => {
  const [selected, setSelected] = useState<string[]>([]);
  const title = intl.string(t.GUILD_ANTIRAID_RESOLVE_TITLE);

  const resolve = async () => {
    const outcome = OUTCOMES.find(({ value }) => selected.includes(value))?.value ?? 'OTHER';

    await client.incidents.resolveRaid(guildId, messageId, outcome);
    showToast({ text: intl.string(t.SAFETY_FEEDBACK_SUCCESS), variant: 'success' });
  };

  const showFailure = () => {
    showToast({ text: intl.string(t.SELF_REMEDIATION_ERROR_GENERIC_TOAST), variant: 'critical' });
  };

  return (
    <FormModal
      {...modalProps}
      title={title}
      subtitle={intl.string(t.GUILD_ANTIRAID_RESOLVE_DESCRIPTION)}
      submitText={intl.string(t.GUILD_AUTOMOD_NOTIFICATION_MARK_AS_RESOLVED)}
      disablesWhilePending
      onSubmit={resolve}
      onError={showFailure}
    >
      <CheckboxGroup
        aria-label={title}
        options={OUTCOMES.map(({ label, value }) => ({ label: intl.string(label), value }))}
        selectedValues={selected}
        onChange={setSelected}
      />
    </FormModal>
  );
};
