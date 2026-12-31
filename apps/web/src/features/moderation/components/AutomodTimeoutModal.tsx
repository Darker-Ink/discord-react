import { useState } from 'react';
import { SearchableSelect, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { DEFAULT_TIMEOUT, TIMEOUT_DURATIONS } from '@/features/moderation/lib/timeoutDurations';

const OPTIONS = TIMEOUT_DURATIONS.map((duration) => ({ id: String(duration.value), ...duration }));

interface AutomodTimeoutModalProps extends ModalRenderProps {
  /** What the rule has now. Leave it out for a rule without a timeout. */
  initialSeconds?: number;

  onSave: (seconds: number) => unknown;
}

export const AutomodTimeoutModal = ({ initialSeconds, onSave, ...props }: AutomodTimeoutModalProps) => {
  const [seconds, setSeconds] = useState(initialSeconds ?? DEFAULT_TIMEOUT);

  return (
    <FormModal
      {...props}
      title="Timeout member"
      subtitle="Choose how long you want to timeout a member if they break this rule. Members in timeout are temporarily not allowed to chat, react in text channels, or connect to voice or Stage channels."
      submitText={initialSeconds ? 'Edit' : 'Save'}
      onSubmit={() => onSave(seconds)}
    >
      <SearchableSelect
        required
        selectionMode="single"
        placeholder="Choose duration"
        options={OPTIONS}
        maxOptionsVisible={OPTIONS.length}
        value={seconds}
        onSelectionChange={(value?: number | null) => setSeconds(value ?? DEFAULT_TIMEOUT)}
      />
    </FormModal>
  );
};
