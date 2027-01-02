import {
  canEveryone,
  ChannelType,
  GuildFeature,
  hasGuildFeature,
  HelpArticle,
  isBlocked,
  Permissions,
  type Channel,
} from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button } from 'discord-mana';
import systemMessage from '@/features/composer/assets/system-message.svg';
import { JoinedPopout, JoinSteps, useIsPreviewing, useWelcome, WriteToJoin } from '@/features/previews';
import { useCanFollow } from '@/shared/hooks/useCanFollow';
import { useCanSend } from '@/shared/hooks/useCanSend';
import { useEmphasis } from '@/shared/hooks/useEmphasis';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser, useGuild, useMember, useUser } from '@/shared/hooks/useEntities';
import { useVerificationGate } from '@/shared/hooks/useVerificationGate';
import { helpArticle } from '@/shared/lib/helpArticle';
import { BlockedUserNotice } from './BlockedUserNotice';
import { ChatBlocker } from './ChatBlocker';
import { FollowBlocker } from './FollowBlocker';
import { MessageInput } from './MessageInput';
import { TypingRow } from './TypingRow';
import { VerificationBlocker } from './VerificationBlocker';

interface ComposerContentProps {
  channel: Channel;
  isInPanel?: boolean;
}

export const ComposerContent = ({ channel, isInPanel }: ComposerContentProps) => {
  const canSend = useCanSend(channel);
  const [isSlowModeEmphasized, emphasizeSlowMode] = useEmphasis();
  const user = useCurrentUser();
  const member = useMember(channel.guild_id, user?.id);
  const gate = useVerificationGate(channel.guild_id);

  const guild = useGuild(channel.guild_id);
  const isPreviewing = useIsPreviewing(channel.guild_id);
  const canFollow = useCanFollow(channel);

  useWelcome(guild);

  const recipientId = channel.type === ChannelType.DM ? (channel.recipient_ids?.[0] ?? '') : '';
  const recipient = useUser(recipientId);
  const isRecipientBlocked = useClientStore('relationships', (state) => isBlocked(state, recipientId));

  if (recipient?.system) {
    return (
      <ChatBlocker
        image={systemMessage}
        message={intl.string(t.SYSTEM_DM_CHANNEL_DESCRIPTION)}
        subtitle={intl.string(t.SYSTEM_DM_CHANNEL_DESCRIPTION_SUBTEXT)}
        action={
          <Button
            size="sm"
            variant="secondary"
            text={intl.string(t.LEARN_MORE)}
            onClick={() => window.open(helpArticle(HelpArticle.SystemMessages))}
          />
        }
      />
    );
  }

  if (isRecipientBlocked) {
    return <BlockedUserNotice userId={recipientId} />;
  }

  if (canFollow && !canSend) {
    return <FollowBlocker channel={channel} isPreviewing={isPreviewing} />;
  }

  if (gate?.needsEmail && !user?.email) {
    return <VerificationBlocker guildId={channel.guild_id ?? ''} gate={gate} />;
  }

  if (member?.pending && guild && hasGuildFeature(guild, GuildFeature.MemberVerificationGateEnabled)) {
    return <JoinSteps guild={guild} />;
  }

  if (gate) {
    return <VerificationBlocker guildId={channel.guild_id ?? ''} gate={gate} />;
  }

  const isForMembers = guild !== undefined && isPreviewing && canEveryone(guild, channel, Permissions.SendMessages);

  const input = (
    <>
      <TypingRow channel={channel} isSlowModeEmphasized={isSlowModeEmphasized} />

      <MessageInput
        channel={channel}
        isInPanel={isInPanel}
        isDisabled={!canSend}
        isForMembers={isForMembers}
        onTooEarly={emphasizeSlowMode}
      />
    </>
  );

  return guild ? (
    <JoinedPopout guild={guild}>
      {isForMembers ? <WriteToJoin guildId={guild.id}>{input}</WriteToJoin> : input}
    </JoinedPopout>
  ) : (
    input
  );
};
