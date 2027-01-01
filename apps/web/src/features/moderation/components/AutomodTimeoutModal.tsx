import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { SearchableSelect, type ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { DEFAULT_TIMEOUT, getTimeoutDurations } from '@/features/moderation/lib/timeoutDurations';

interface AutomodTimeoutModalProps extends ModalRenderProps {
  /** What the rule has now. Leave it out for a rule without a timeout. */
  initialSeconds?: number;

  onSave: (seconds: number) => unknown;
}

export const AutomodTimeoutModal = ({ initialSeconds, onSave, ...props }: AutomodTimeoutModalProps) => {
  const [seconds, setSeconds] = useState(initialSeconds ?? DEFAULT_TIMEOUT);
  const options = getTimeoutDurations().map((duration) => ({ id: String(duration.value), ...duration }));

  return (
    <FormModal
      {...props}
      title={intl.string(t.GUILD_AUTOMOD_ACTIONS_DISABLE_GUILD_COMMUNICATION_FOR_USER)}
      subtitle={intl.string(t.GUILD_AUTOMOD_DISABLE_GUILD_COMMUNICATION_MODAL_DESCRIPTION)}
      submitText={intl.string(initialSeconds ? t.EDIT : t.SAVE)}
      onSubmit={() => onSave(seconds)}
    >
      <SearchableSelect
        required
        selectionMode="single"
        placeholder={intl.string(t.GUILD_AUTOMOD_DISABLE_GUILD_COMMUNICATION_PLACEHOLDER)}
        options={options}
        maxOptionsVisible={options.length}
        value={seconds}
        onSelectionChange={(value?: number | null) => setSeconds(value ?? DEFAULT_TIMEOUT)}
      />
    </FormModal>
  );
};
