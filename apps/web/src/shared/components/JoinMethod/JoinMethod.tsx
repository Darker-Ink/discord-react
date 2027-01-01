import { JoinSource, type Guild, type MemberOrigin } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Clickable, Text, Tooltip } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import { hasJoinContext, JoinContext } from './JoinContext';
import styles from './JoinMethod.module.css';
import { getOriginName, JoinSourceIcon } from './joinSources';

const Muted = ({ text, tooltip }: { text: string; tooltip: string }) => (
  <Tooltip text={tooltip}>
    <Text variant="body-sm/medium" color="text-muted" className={styles.unknown}>
      {text}
    </Text>
  </Tooltip>
);

interface JoinMethodProps {
  guild: Guild;
  userId: string;

  /** Who invited them is in a tooltip, not below. */
  isCompact?: boolean;

  onSelect?: (origin: MemberOrigin) => void;
  onInviterClick?: (userId: string) => void;
}

/** How someone came to the server. */
export const JoinMethod = ({ guild, userId, isCompact = false, onSelect, onInviterClick }: JoinMethodProps) => {
  const origin = useClientStore('memberSearches', ({ origins }) => origins[guild.id]?.[userId]);
  const hidesInvites = useStreamerMode('hidesInvites');
  const { join_source_type: source, source_invite_code: code, inviter_id: inviterId } = origin ?? {};

  useEffect(() => {
    if (inviterId) {
      void client.members.request(guild.id, [inviterId]);
      void client.users.loadProfile(inviterId, guild.id);
    }
  }, [guild.id, inviterId]);

  if (origin === undefined || !source) {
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

  const name = getOriginName(origin);

  const method = (
    <Clickable
      className={clsx(styles.method, onSelect && styles.clickable)}
      aria-label={name}
      onClick={
        onSelect &&
        ((event) => {
          event.stopPropagation();
          onSelect(origin);
        })
      }
    >
      <JoinSourceIcon source={source} size={12} className={source === JoinSource.Bot ? styles.bot : undefined} />
      <Text variant="body-sm/medium">{name}</Text>
    </Clickable>
  );

  if (isCompact) {
    return hasJoinContext(origin) ? (
      <Tooltip __unsupportedReactNodeAsText={<JoinContext guild={guild} origin={origin} />}>{method}</Tooltip>
    ) : (
      method
    );
  }

  return (
    <div className={styles.context}>
      {method}

      <div className={styles.footer}>
        <JoinContext guild={guild} origin={origin} onInviterClick={onInviterClick} />
      </div>
    </div>
  );
};
