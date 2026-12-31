import type { Channel, Message } from '@discord-react/core';
import { EmojiIntention, EmojiPicker } from 'discord-mana';
import { react } from '@/features/messages/lib/messageActions';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useChannel } from '@/shared/hooks/useEntities';
import { DEFAULT_REACTIONS } from '@/shared/lib/emojiUsage';

interface ReactionPickerProps {
  message: Message;
  onClose: () => void;
}

const ChannelReactionPicker = ({ channel, message, onClose }: ReactionPickerProps & { channel: Channel }) => {
  const emojiPicker = useEmojiPicker(channel, DEFAULT_REACTIONS);

  return (
    <EmojiPicker
      {...emojiPicker}
      pickerIntention={EmojiIntention.REACTION}
      guildId={channel.guild_id ?? null}
      onSelectEmoji={({ emoji }) => react(message, emoji)}
      closePopout={onClose}
    />
  );
};

/** All emojis the user can react with here. */
export const ReactionPicker = (props: ReactionPickerProps) => {
  const channel = useChannel(props.message.channel_id);

  return channel && <ChannelReactionPicker channel={channel} {...props} />;
};
