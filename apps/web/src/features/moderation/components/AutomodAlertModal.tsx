import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { SearchableSelect, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { FormError, FormModalFrame, useFormSubmit } from '@/features/modals';
import { getChannelLabel, type ChannelSummary } from '@/shared/lib/channels';

interface AutomodAlertModalProps extends ModalRenderProps {
  /** The server's text channels. */
  channels: ChannelSummary[];

  /** What the rule has now. Leave it out for a rule without an alert. */
  initialChannelId?: string;

  onSave: (channelId: string) => unknown;
}

/** Where messages go that an AutoMod rule flagged. */
export const AutomodAlertModal = ({ channels, initialChannelId, onSave, ...props }: AutomodAlertModalProps) => {
  const [channelId, setChannelId] = useState(initialChannelId);

  const save = () => {
    if (!channelId) {
      const message = intl.string(t.GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_ERROR_NO_CHANNEL);

      throw new FormError(message, { channel: message });
    }

    return onSave(channelId);
  };

  const form = useFormSubmit(save, props.onClose);
  const error = form.fieldErrors.channel;

  return (
    <FormModalFrame
      {...props}
      form={form}
      title="Send alert"
      subtitle="Choose a channel to post the alert message to. The alert will contain the flagged message contents, author, and channel it was originally posted to."
      submitText={initialChannelId ? 'Edit' : 'Save'}
    >
      <Stack gap={8}>
        <SearchableSelect
          selectionMode="single"
          required
          placeholder={intl.string(t.GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_CHANNEL_PLACEHOLDER)}
          value={channelId}
          onSelectionChange={(id: unknown) => setChannelId(String(id))}
          options={channels
            .filter(({ type }) => type !== ChannelType.GuildCategory)
            .map((channel) => ({ id: channel.id, value: channel.id, label: getChannelLabel(channel) }))}
        />

        <Text
          variant="body-sm/normal"
          color={error ? 'text-feedback-critical' : 'text-muted'}
          role={error ? 'alert' : undefined}
        >
          {error ?? intl.string(t.GUILD_AUTOMOD_ACTIONS_FLAG_TO_CHANNEL_MODAL_CHANNEL_HELPER)}
        </Text>
      </Stack>
    </FormModalFrame>
  );
};
