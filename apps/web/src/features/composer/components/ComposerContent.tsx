import { ChannelType, isBlocked, type Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { useCanSend } from '@/shared/hooks/useCanSend';
import { useEmphasis } from '@/features/composer/hooks/useEmphasis';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useMember, useUser } from '@/shared/hooks/useEntities';
import { BlockedUserNotice } from './BlockedUserNotice';
import { ChatBlocker } from './ChatBlocker';
import { MessageInput } from './MessageInput';
import { TypingRow } from './TypingRow';

export const ComposerContent = ({ channel }: { channel: Channel }) => {
  const canSend = useCanSend(channel);
  const [isSlowModeEmphasized, emphasizeSlowMode] = useEmphasis();
  const member = useMember(channel.guild_id, useCurrentUser()?.id);

  const recipientId = channel.type === ChannelType.DM ? (channel.recipient_ids?.[0] ?? '') : '';
  const recipient = useUser(recipientId);
  const isRecipientBlocked = useClientStore('relationships', (state) => isBlocked(state, recipientId));

  if (recipient?.system) {
    return (
      <ChatBlocker
        message={intl.string(t.SYSTEM_DM_CHANNEL_DESCRIPTION)}
        subtitle={intl.string(t.SYSTEM_DM_CHANNEL_DESCRIPTION_SUBTEXT)}
      />
    );
  }

  if (isRecipientBlocked) {
    return <BlockedUserNotice userId={recipientId} />;
  }

  if (member?.pending) {
    return <ChatBlocker message={intl.string(t.MEMBER_VERIFICATION_CHAT_BLOCKER_TEXT)} />;
  }

  return (
    <>
      <TypingRow channel={channel} isSlowModeEmphasized={isSlowModeEmphasized} />
      <MessageInput channel={channel} isDisabled={!canSend} onTooEarly={emphasizeSlowMode} />
    </>
  );
};
