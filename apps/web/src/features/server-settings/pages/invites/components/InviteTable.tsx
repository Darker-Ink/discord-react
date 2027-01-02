import type { Channel, Guild, ManagedInvite } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import { useInvitePause } from '@/features/server-settings/pages/invites/hooks/useInvitePause';
import { useStreamerMode } from '@/shared/lib/streamerMode';
import columns from './InviteColumns.module.css';
import styles from './InviteTable.module.css';
import { LinkedChannelRow } from './LinkedChannelRow';
import { ServerInviteRow } from './ServerInviteRow';

const COLUMNS = [
  { label: t.INSTANT_INVITE_INVITER, className: columns.inviter },
  { label: t.INSTANT_INVITE_INVITE_CODE, className: columns.code },
  { label: t.INSTANT_INVITE_USES, className: columns.uses },
  { label: t.INSTANT_INVITE_EXPIRES, className: columns.expires },
  { label: t.ROLES, className: columns.roles },
];

interface InviteTableProps {
  guild: Guild;
  invites: ManagedInvite[];

  /** They're listed too, because people get in through them. */
  linkedChannels: Channel[];

  /** For when all of them are for the same one. */
  hidesChannels?: boolean;
}

export const InviteTable = ({ guild, invites, linkedChannels, hidesChannels = false }: InviteTableProps) => {
  const { isPaused } = useInvitePause(guild);
  const isHidden = useStreamerMode('hidesInvites');

  return (
    <div role="table" aria-label={intl.string(t.INVITES)}>
      <div role="row" className={styles.header}>
        {COLUMNS.map(({ label, className }) => (
          <div key={intl.string(label)} role="columnheader" className={className}>
            <Text variant="body-md/medium">{intl.string(label)}</Text>
          </div>
        ))}
      </div>

      {invites.map((invite) => (
        <ServerInviteRow
          key={invite.code}
          guild={guild}
          invite={invite}
          isPaused={isPaused}
          isHidden={isHidden}
          hidesChannel={hidesChannels}
        />
      ))}

      {linkedChannels.map((channel) => {
        return (
          channel.linked_lobby && (
            <LinkedChannelRow
              key={channel.id}
              channel={channel}
              link={channel.linked_lobby}
              isPaused={isPaused}
              hidesChannel={hidesChannels}
            />
          )
        );
      })}
    </div>
  );
};
