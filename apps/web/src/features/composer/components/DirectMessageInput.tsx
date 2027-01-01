import { ChannelType, getMessageLimit, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { ChannelTextArea, type UserPopoutMessageInputProps } from 'discord-mana';
import { useMemo, useState } from 'react';
import { useEditorResolvers } from '@/features/composer/hooks/useEditorResolvers';
import { DIRECT_MESSAGE_INPUT } from '@/features/composer/lib/inputType';
import { recordSentEmojis } from '@/features/composer/lib/recordSentEmojis';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { openConversation } from '@/features/dms';
import { client } from '@/shared/lib/client';

/** Stands in for the DM, which might not exist before something is sent. */
const createDirectChannel = (userId: string) => {
  return { id: '', type: ChannelType.DM, recipient_ids: [userId] } as unknown as Channel;
};

/** The input on someone's profile. It sends the message and goes to the DM. */
export const DirectMessageInput = (props: UserPopoutMessageInputProps) => {
  const { user, displayName, onClose, className, editorClassName } = props;
  const [text, setText] = useState('');
  const channel = useMemo(() => createDirectChannel(user.id), [user.id]);
  const emojiPicker = useEmojiPicker(channel);
  const resolvers = useEditorResolvers(channel, emojiPicker.guilds);
  const limit = getMessageLimit(useCurrentUser());

  const send = async (value: string) => {
    const content = value.trim();

    if (content === '' || content.length > limit) {
      return false;
    }

    const channelId = await client.privateChannels.open(user.id);

    client.messages.send(channelId, { content });
    recordSentEmojis(content);
    onClose?.();
    void openConversation(user.id);

    return true;
  };

  return (
    <ChannelTextArea
      className={className}
      editorClassName={editorClassName}
      type={DIRECT_MESSAGE_INPUT}
      guildId={null}
      channelId=""
      value={text}
      placeholder={intl.formatToPlainString(t.QUICK_DM_USER, { name: displayName })}
      maxCharacterCount={limit}
      resolvers={resolvers}
      emojiPickerProps={emojiPicker}
      onChange={setText}
      onSubmit={send}
    />
  );
};
