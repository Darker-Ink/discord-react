import { getMemberDisplay, JoinSource, type Guild, type MemberOrigin } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import {
  Clickable,
  CompassIcon,
  GameControllerIcon,
  HubIcon,
  LinkIcon,
  NameWithRole,
  RobotIcon,
  Text,
  Tooltip,
  WebhookIcon,
  type IconProps,
} from 'discord-mana';
import { useEffect, type ComponentType } from 'react';
import { openModView } from '@/features/mod-view/lib/modViews';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel, useMember, useUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import styles from './JoinMethod.module.css';
import { ManualVerificationIcon } from './ManualVerificationIcon';

const ICONS: Record<number, ComponentType<IconProps>> = {
  [JoinSource.Bot]: RobotIcon,
  [JoinSource.Integration]: WebhookIcon,
  [JoinSource.Discovery]: CompassIcon,
  [JoinSource.Hub]: HubIcon,
  [JoinSource.Invite]: LinkIcon,
  [JoinSource.VanityUrl]: LinkIcon,
  [JoinSource.ManualVerification]: ManualVerificationIcon,
  [JoinSource.LinkedChannel]: GameControllerIcon,
};

const NAMES: Record<number, PlainMessage> = {
  [JoinSource.Unknown]: t.MEMBER_SAFETY_JOIN_TYPE_UNKNOWN,
  [JoinSource.Bot]: t.MEMBER_SAFETY_JOIN_TYPE_BOT,
  [JoinSource.Integration]: t.MEMBER_SAFETY_JOIN_TYPE_INTEGRATION,
  [JoinSource.Discovery]: t.MEMBER_SAFETY_JOIN_TYPE_DISCOVERY,
  [JoinSource.Hub]: t.MEMBER_SAFETY_JOIN_TYPE_HUB,
  [JoinSource.ManualVerification]: t.MEMBER_SAFETY_JOIN_TYPE_MANUAL_VERIFICATION,
  [JoinSource.LinkedChannel]: t.MEMBER_SAFETY_JOIN_TYPE_SOCIAL_LAYER_INTEGRATION_LINKED_CHANNEL,
};

const INTEGRATIONS: Record<string, PlainMessage> = {
  twitch: t.MEMBER_SAFETY_JOIN_TYPE_INTEGRATION_TWITCH,
  youtube: t.MEMBER_SAFETY_JOIN_TYPE_INTEGRATION_YOUTUBE,
};

const SOURCES_WITH_INVITER: number[] = [JoinSource.Bot, JoinSource.Invite, JoinSource.ManualVerification];

const getName = ({
  join_source_type: source,
  source_invite_code: code,
  integration_type: integration,
}: MemberOrigin) => {
  if (source === JoinSource.Invite || source === JoinSource.VanityUrl) {
    return code ?? '';
  }

  if (source === JoinSource.ManualVerification && code) {
    return intl.formatToPlainString(t.MEMBER_SAFETY_JOIN_TYPE_MANUAL_VERIFICATION_CODE, { code });
  }

  return intl.string(INTEGRATIONS[integration ?? ''] ?? NAMES[source ?? 0] ?? t.MEMBER_SAFETY_JOIN_TYPE_UNKNOWN);
};

const Muted = ({ text, tooltip }: { text: string; tooltip: string }) => (
  <Tooltip text={tooltip}>
    <Text variant="body-sm/medium" color="text-muted" className={styles.unknown}>
      {text}
    </Text>
  </Tooltip>
);

interface InviterProps {
  guild: Guild;
  userId: string;
  isBot: boolean;
}

/** Who let them in. A click goes on to them. */
const Inviter = ({ guild, userId, isBot }: InviterProps) => {
  const user = useUser(userId);
  const member = useMember(guild.id, userId);
  const display = user && getMemberDisplay(guild, user, member);

  useEffect(() => {
    void client.members.request(guild.id, [userId]);
    void client.users.loadProfile(userId, guild.id);
  }, [guild.id, userId]);

  return (
    display && (
      <div className={styles.inviter}>
        <Text variant="body-xs/medium">
          {intl.string(isBot ? t.MEMBER_SAFETY_INVITER_BOT_TOOLTIP : t.MEMBER_SAFETY_INVITER_TOOLTIP)}
        </Text>

        <Clickable className={styles.person} onClick={() => openModView(guild.id, userId)}>
          <UserAvatar user={user} size="SIZE_16" />

          <Text variant="body-xs/medium">
            <NameWithRole name={display.name} colorString={display.colorString} colorStrings={display.colorStrings} />
          </Text>
        </Clickable>
      </div>
    )
  );
};

const LinkedChannel = ({ channelId }: { channelId: string }) => {
  const channel = useChannel(channelId);

  return (
    <Text variant="body-xs/medium">
      {intl.format(t.MEMBER_SAFETY_SOCIAL_LAYER_INTEGRATION_LINKED_CHANNEL_TOOLTIP, {
        channelName: channel?.name ?? intl.string(t.UNKNOWN_CHANNEL),
      })}
    </Text>
  );
};

/** How someone came to the server. */
export const JoinMethod = ({ guild, userId }: { guild: Guild; userId: string }) => {
  const origin = useClientStore('memberSearches', ({ origins }) => origins[guild.id]?.[userId]);
  const hidesInvites = useStreamerMode('hidesInvites');
  const { join_source_type: source, source_invite_code: code, inviter_id: inviterId } = origin ?? {};

  if (origin === undefined || source === undefined || source === null) {
    return (
      <Muted
        text={intl.string(t.MEMBERS_SAFETY_UNKNOWN_INVITE_CODE)}
        tooltip={intl.string(t.MEMBER_SAFETY_JOIN_TYPE_UNKNOWN_TOOLTIP)}
      />
    );
  }

  const hasCode =
    source === JoinSource.Invite ||
    source === JoinSource.VanityUrl ||
    (source === JoinSource.ManualVerification && Boolean(code));

  if (hidesInvites && hasCode) {
    return (
      <Muted
        text={intl.string(t.MEMBER_SAFETY_JOIN_TYPE_HIDDEN)}
        tooltip={intl.string(t.MEMBER_SAFETY_JOIN_TYPE_HIDDEN_TOOLTIP)}
      />
    );
  }

  const Icon = ICONS[source];
  const channelId = origin.join_source_channel_id;

  return (
    <div className={styles.context}>
      <div className={styles.method}>
        {Icon && (
          <Icon
            size="custom"
            width={12}
            height={12}
            color="currentColor"
            className={source === JoinSource.Bot ? styles.bot : undefined}
          />
        )}

        <Text variant="body-sm/medium">{getName(origin)}</Text>
      </div>

      {inviterId && SOURCES_WITH_INVITER.includes(source) && (
        <Inviter guild={guild} userId={inviterId} isBot={source === JoinSource.Bot} />
      )}

      {source === JoinSource.LinkedChannel && channelId && <LinkedChannel channelId={channelId} />}
    </div>
  );
};
