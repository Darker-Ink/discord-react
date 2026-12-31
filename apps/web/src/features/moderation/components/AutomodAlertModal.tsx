import { useState } from 'react';
import type { ModalRenderProps } from 'discord-mana';
import { FormModal } from '@/features/modals';
import { ChannelPicker } from '@/shared/components/ChannelPicker';
import type { ChannelSummary } from '@/shared/lib/channels';

interface AutomodAlertModalProps extends ModalRenderProps {
  /** The server's text channels. */
  channels: ChannelSummary[];

  /** What the rule has now. Leave it out for a rule without an alert. */
  initialChannelId?: string;

  onSave: (channelId: string) => unknown;
}

export const AutomodAlertModal = ({ channels, initialChannelId, onSave, ...props }: AutomodAlertModalProps) => {
  const [channelId, setChannelId] = useState(initialChannelId ?? null);

  return (
    <FormModal
      {...props}
      title="Send alert"
      subtitle="Choose a channel to post the alert message to. The alert will contain the flagged message contents, author, and channel it was originally posted to."
      submitText={initialChannelId ? 'Edit' : 'Save'}
      canSubmit={channelId !== null}
      onSubmit={() => channelId && onSave(channelId)}
    >
      <ChannelPicker
        required
        channels={channels}
        value={channelId}
        onChange={setChannelId}
        placeholder="Select a text channel"
        helperText="Anyone with access to this text channel will see the alert."
      />
    </FormModal>
  );
};
