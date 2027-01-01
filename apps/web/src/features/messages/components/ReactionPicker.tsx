import type { Channel, Message } from '@discord/core';
import { EmojiIntention, EmojiPicker } from 'discord-mana';
import { react } from '@/features/messages/lib/messageActions';
import { ReactionLocation } from '@/features/messages/lib/reactionLocations';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { useChannel } from '@/shared/hooks/useEntities';

interface ReactionPickerProps {
  message: Message;
  onClose: () => void;
}

const ChannelReactionPicker = ({ channel, message, onClose }: ReactionPickerProps & { channel: Channel }) => {
  const emojiPicker = useEmojiPicker(channel, 'reaction');
  const canBurst = useNitroFeature('superReactions');

  return (
    <EmojiPicker
      {...emojiPicker}
      pickerIntention={EmojiIntention.REACTION}
      guildId={channel.guild_id ?? null}
      canBurst={canBurst}
      onSelectEmoji={({ emoji, isBurst }) => react(message, emoji, { isBurst, location: ReactionLocation.Picker })}
      closePopout={onClose}
    />
  );
};

/** All emojis the user can react with here. */
export const ReactionPicker = (props: ReactionPickerProps) => {
  const channel = useChannel(props.message.channel_id);

  return channel && <ChannelReactionPicker channel={channel} {...props} />;
};
