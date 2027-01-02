import { hasFlag, type Guild, type ManagedInvite } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { CircleInformationIcon, Text, Tooltip } from 'discord-mana';
import { useNow } from '@/shared/hooks/useNow';
import { client } from '@/shared/lib/client';
import { formatCountdown } from '@/shared/lib/formatDuration';
import { InviteRoles } from './InviteRoles';
import { InviteTableRow } from './InviteTableRow';
import rowStyles from './InviteTableRow.module.css';
import styles from './ServerInviteRow.module.css';

/** For servers where people have to apply, this one lets them in right away. */
const SKIPS_APPLICATION = 1 << 3;

const TimeLeft = ({ expiresAt }: { expiresAt: string }) => {
  const end = Date.parse(expiresAt);
  const now = useNow(end);

  return formatCountdown(Math.max(0, Math.floor((end - now) / 1000)));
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
    <InviteTableRow
      user={invite.inviter}
      channel={hidesChannel ? null : invite.channel}
      isPaused={isPaused}
      uses={maxUses > 0 ? `${uses}/${maxUses}` : uses}
      expires={
        expiresAt ? <TimeLeft expiresAt={expiresAt} /> : <span aria-label={intl.string(t.MAX_AGE_NEVER)}>∞</span>
      }
      roles={<InviteRoles guildId={guild.id} roles={roles} />}
      source={
        <>
          <Text variant="body-sm/normal" className={clsx(styles.code, rowStyles.cut)}>
            {isHidden ? '...' : code}
          </Text>

          {!isHidden && hasFlag(flags, SKIPS_APPLICATION) && (
            <div className={styles.bypass}>
              <Text variant="body-xs/normal" color="text-muted" className={rowStyles.cut}>
                {intl.string(t.BYPASS_JOIN_APPLICATIONS)}
              </Text>

              <Tooltip text={intl.string(t.BYPASS_JOIN_APPLICATIONS_EXPLAINER)}>
                <CircleInformationIcon size="xxs" color="currentColor" className={styles.infoIcon} />
              </Tooltip>
            </div>
          )}
        </>
      }
      onRemove={() => void client.invites.revoke(code, guild.id).catch(() => {})}
    />
  );
};
