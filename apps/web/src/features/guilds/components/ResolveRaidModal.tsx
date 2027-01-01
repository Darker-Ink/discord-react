import { useState } from 'react';
import { CheckboxGroup, showToast, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import type { RaidOutcome } from '@discord-react/core';
import { client } from '@/shared/lib/client';

/** Discord takes one answer. The first one here that's checked is sent. */
const OUTCOMES: { label: string; value: RaidOutcome }[] = [
  { label: 'Increased activity from normal members. No action needed.', value: 'LEGITIMATE_ACTIVITY' },
  { label: 'DM spam. Spammers were removed.', value: 'DM_SPAM' },
  { label: 'Join raid. Raiders were removed.', value: 'JOIN_RAID' },
  { label: 'Other', value: 'OTHER' },
];

interface ResolveRaidModalProps extends ModalRenderProps {
  guildId: string;

  /** The message with the alert. */
  messageId: string;
}

export const ResolveRaidModal = ({ guildId, messageId, ...modalProps }: ResolveRaidModalProps) => {
  const [selected, setSelected] = useState<string[]>([]);

  const resolve = async () => {
    const outcome = OUTCOMES.find(({ value }) => selected.includes(value))?.value ?? 'OTHER';

    await client.incidents.resolveRaid(guildId, messageId, outcome);
    showToast({ text: 'Thanks for letting us know!', variant: 'success' });
  };

  return (
    <FormModal
      {...modalProps}
      title="What happened?"
      subtitle="Let your mods know how this alert was resolved. Discord will use your response to improve our alerts and tools."
      submitText="Mark as resolved"
      onSubmit={resolve}
    >
      <CheckboxGroup aria-label="What happened?" options={OUTCOMES} selectedValues={selected} onChange={setSelected} />
    </FormModal>
  );
};
