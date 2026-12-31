import { ChannelType, isBlocked, type Channel } from '@discord-react/core';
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
        message="This chat is reserved for official Discord notifications."
        subtitle="Discord will never ask you for your password or account token."
      />
    );
  }

  if (isRecipientBlocked) {
    return <BlockedUserNotice userId={recipientId} />;
  }

  if (member?.pending) {
    return <ChatBlocker message="You must complete a few more steps before you can start talking in this server." />;
  }

  return (
    <>
      <TypingRow channel={channel} isSlowModeEmphasized={isSlowModeEmphasized} />
      <MessageInput channel={channel} isDisabled={!canSend} onTooEarly={emphasizeSlowMode} />
    </>
  );
};
