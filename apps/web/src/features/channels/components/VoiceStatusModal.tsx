import { MaxLength, getErrorMessage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { ChannelTextArea, ExpressiveModal, Field, type ModalRenderProps } from 'discord-mana';
import { UserError, useSubmit } from '@/features/modals';
import type { ChannelSummary } from '@/shared/lib/channels';
import artwork from '@/features/channels/assets/voice-status.svg';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import styles from './VoiceStatusModal.module.css';

const SHOW_COUNT_AFTER = 250;

interface VoiceStatusModalProps extends ModalRenderProps {
  channel: ChannelSummary;

  /** The one it has now. */
  status?: string;
}

/** Says what a voice channel is about, for as long as someone is in it. */
export const VoiceStatusModal = ({ channel, status = '', onClose, ...props }: VoiceStatusModalProps) => {
  const emojiPicker = useEmojiPicker(useChannel(channel.id));
  const [value, setValue] = useState(status);
  const isTooLong = value.length > MaxLength.VoiceStatus;

  const save = async () => {
    if (value === status) {
      return;
    }

    try {
      await client.channels.setVoiceStatus(channel.id, value);
    } catch (error) {
      throw new UserError(getErrorMessage(error) ?? intl.string(t.UNEXPECTED_ERROR));
    }
  };

  const { submit, isPending, error } = useSubmit(save, onClose);

  return (
    <ExpressiveModal
      {...props}
      onClose={onClose}
      graphic={{ type: 'image', src: artwork }}
      title={intl.string(t.VOICE_CHANNEL_STATUS_MODAL_TITLE)}
      subtitle={intl.string(t.VOICE_CHANNEL_STATUS_MODAL_SUBTITLE)}
      actions={[
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose },
        {
          text: intl.string(t.VOICE_CHANNEL_STATUS_MODAL_SET_STATUS),
          variant: 'primary',
          autoFocus: false,
          loading: isPending,
          disabled: isTooLong,
          onClick: () => void submit(),
        },
      ]}
    >
      <Field label={intl.string(t.VOICE_CHANNEL_STATUS)} errorMessage={error}>
        <ChannelTextArea
          type="VOICE_CHANNEL_STATUS"
          innerClassName={styles.input}
          characterCountClassName={styles.characterCount}
          guildId={channel.guild_id}
          channelId={channel.id}
          emojiPickerProps={emojiPicker}
          placeholder={intl.formatToPlainString(t.VOICE_CHANNEL_STATUS_MODAL_PREFILL_CHANNEL, {
            channelName: channel.name ?? '',
          })}
          allowNewLines={false}
          maxCharacterCount={MaxLength.VoiceStatus}
          showRemainingCharsAfterCount={SHOW_COUNT_AFTER}
          value={value}
          onChange={setValue}
          onSubmit={async () => {
            if (!isTooLong) {
              await submit();
            }

            return { shouldClear: false, shouldRefocus: true };
          }}
        />
      </Field>
    </ExpressiveModal>
  );
};
