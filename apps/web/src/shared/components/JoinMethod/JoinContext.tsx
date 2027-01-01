import { getMemberDisplay, JoinSource, type Guild, type MemberOrigin } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, NameWithRole, Text } from 'discord-mana';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useChannel, useMember, useUser } from '@/shared/hooks/useEntities';
import styles from './JoinMethod.module.css';

const SOURCES_WITH_INVITER: number[] = [JoinSource.Bot, JoinSource.Invite, JoinSource.ManualVerification];

interface InviterProps {
  guild: Guild;
  userId: string;
  isBot: boolean;
  onClick?: (userId: string) => void;
}

const Inviter = ({ guild, userId, isBot, onClick }: InviterProps) => {
  const user = useUser(userId);
  const member = useMember(guild.id, userId);

  if (!user) {
    return null;
  }

  const { name, colorString, colorStrings } = getMemberDisplay(guild, user, member);

  return (
    <div className={styles.inviter}>
      <Text variant="body-xs/medium">
        {intl.string(isBot ? t.MEMBER_SAFETY_INVITER_BOT_TOOLTIP : t.MEMBER_SAFETY_INVITER_TOOLTIP)}
      </Text>

      <Clickable
        className={clsx(styles.person, onClick && styles.clickable)}
        tabIndex={onClick ? 0 : -1}
        onClick={onClick && (() => onClick(userId))}
      >
        <UserAvatar user={user} size="SIZE_16" />

        <Text variant="body-xs/medium">
          <NameWithRole name={name} colorString={colorString} colorStrings={colorStrings} />
        </Text>
      </Clickable>
    </div>
  );
};

const LinkedChannel = ({ channelId }: { channelId: string | null | undefined }) => {
  const channel = useChannel(channelId);

  return (
    <Text variant="body-xs/medium">
      {intl.format(t.MEMBER_SAFETY_SOCIAL_LAYER_INTEGRATION_LINKED_CHANNEL_TOOLTIP, {
        channelName: channel?.name ?? intl.string(t.UNKNOWN_CHANNEL),
      })}
    </Text>
  );
};

export const hasJoinContext = ({ join_source_type: source, inviter_id: inviterId }: MemberOrigin) => {
  return source === JoinSource.LinkedChannel || (Boolean(inviterId) && SOURCES_WITH_INVITER.includes(source ?? 0));
};

interface JoinContextProps {
  guild: Guild;
  origin: MemberOrigin;
  onInviterClick?: (userId: string) => void;
}

/** Who let someone in, or through which channel they came. */
export const JoinContext = ({ guild, origin, onInviterClick }: JoinContextProps) => {
  const { join_source_type: source, inviter_id: inviterId, join_source_channel_id: channelId } = origin;

  if (!hasJoinContext(origin)) {
    return null;
  }

  return source === JoinSource.LinkedChannel ? (
    <LinkedChannel channelId={channelId} />
  ) : (
    <Inviter guild={guild} userId={inviterId!} isBot={source === JoinSource.Bot} onClick={onInviterClick} />
  );
};
