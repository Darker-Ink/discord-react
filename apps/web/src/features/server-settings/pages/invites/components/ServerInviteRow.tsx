import { hasFlag, type Guild, type ManagedInvite } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Avatar,
  CircleInformationIcon,
  CircleXIcon,
  Clickable,
  getAvatarSize,
  Text,
  Tooltip,
  useProfileAssets,
} from 'discord-mana';
import hoverStyles from '@/features/server-settings/components/HoverRow.module.css';
import { useNow } from '@/shared/hooks/useNow';
import { client } from '@/shared/lib/client';
import { getChannelLabel } from '@/shared/lib/channels';
import { formatCountdown } from '@/shared/lib/formatDuration';
import { getDisplayName } from '@/shared/lib/names';
import { InviteRoles } from './InviteRoles';
import columns from './InviteColumns.module.css';
import styles from './ServerInviteRow.module.css';

/** For servers where people have to apply, this one lets them in right away. */
const SKIPS_APPLICATION = 1 << 3;

const TimeLeft = ({ expiresAt }: { expiresAt: string }) => {
  const end = Date.parse(expiresAt);
  const now = useNow(end);

  return formatCountdown(Math.max(0, Math.floor((end - now) / 1000)));
};

interface InviteAuthorProps {
  invite: ManagedInvite;
  hidesChannel: boolean;
}

const InviteAuthor = ({ invite: { inviter, channel }, hidesChannel }: InviteAuthorProps) => {
  const assets = useProfileAssets();

  return (
    <div className={styles.author}>
      {inviter && (
        <Avatar
          size="SIZE_24"
          className={styles.avatar}
          src={assets.profileAvatarURL({ user: inviter, canAnimate: false, size: getAvatarSize('SIZE_24') })}
          aria-hidden
        />
      )}

      <div className={styles.names}>
        {inviter && <div className={styles.cut}>{getDisplayName(inviter)}</div>}

        {channel && !hidesChannel && (
          <Text variant="body-xs/normal" color="text-default" className={styles.cut}>
            {getChannelLabel(channel)}
          </Text>
        )}
      </div>
    </div>
  );
};

interface ServerInviteRowProps {
  guild: Guild;
  invite: ManagedInvite;

  /** Nobody can use it at the moment. */
  isPaused: boolean;

  /** In streamer mode others don't get to see the code. */
  isHidden: boolean;

  hidesChannel: boolean;
}

export const ServerInviteRow = ({ guild, invite, isPaused, isHidden, hidesChannel }: ServerInviteRowProps) => {
  const { code, uses, max_uses: maxUses, expires_at: expiresAt, flags = 0 } = invite;
  const roles = invite.roles?.flatMap(({ id }) => guild.roles[id] ?? []) ?? [];

  return (
    <div role="row" className={clsx(hoverStyles.row, styles.row, { [styles.paused]: isPaused })}>
      <div role="cell" className={clsx(columns.inviter, styles.cell)}>
        <InviteAuthor invite={invite} hidesChannel={hidesChannel} />
      </div>

      <div role="cell" className={clsx(columns.code, styles.cell)}>
        <Text variant="body-sm/normal" className={clsx(styles.code, styles.cut)}>
          {isHidden ? '...' : code}
        </Text>

        {!isHidden && hasFlag(flags, SKIPS_APPLICATION) && (
          <div className={styles.bypass}>
            <Text variant="body-xs/normal" color="text-muted" className={styles.cut}>
              {intl.string(t.BYPASS_JOIN_APPLICATIONS)}
            </Text>

            <Tooltip text={intl.string(t.BYPASS_JOIN_APPLICATIONS_EXPLAINER)}>
              <CircleInformationIcon size="xxs" color="currentColor" className={styles.infoIcon} />
            </Tooltip>
          </div>
        )}
      </div>

      <div role="cell" className={clsx(columns.uses, styles.cell)}>
        <Text variant="body-sm/normal" className={styles.number}>
          {maxUses > 0 ? `${uses}/${maxUses}` : uses}
        </Text>
      </div>

      <div role="cell" className={clsx(columns.expires, styles.cell)}>
        <Text variant="body-sm/normal" className={styles.number}>
          {expiresAt ? <TimeLeft expiresAt={expiresAt} /> : <span aria-label={intl.string(t.MAX_AGE_NEVER)}>∞</span>}
        </Text>
      </div>

      <div role="cell" className={clsx(columns.roles, styles.cell)}>
        <InviteRoles guildId={guild.id} roles={roles} />

        <Clickable
          className={styles.revoke}
          aria-label={intl.string(t.REMOVE)}
          onClick={() => void client.invites.revoke(code, guild.id).catch(() => {})}
        >
          <CircleXIcon size="xs" color="currentColor" />
        </Clickable>
      </div>
    </div>
  );
};
