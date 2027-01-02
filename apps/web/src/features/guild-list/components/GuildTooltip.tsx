import { getIncidents, GuildFeature, hasGuildFeature, isMuted, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GuildBadge, Text } from 'discord-mana';
import { useGuildVoice } from '@/features/guild-list/hooks/useGuildVoice';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildSettings } from '@/shared/hooks/useEntities';
import { formatMuteEnd } from '@/shared/lib/formatMuteEnd';
import { getBadgeGuild } from '@/shared/lib/getBadgeGuild';
import styles from './GuildTooltip.module.css';
import { TooltipPeople } from './TooltipPeople';

/** Who is in voice, and that it's muted. */
const GuildActivity = ({ guild }: { guild: Guild }) => {
  const settings = useGuildSettings(guild.id);
  const voice = useGuildVoice(guild);
  const hasPeople = voice.voiceIds.length > 0 || voice.streamIds.length > 0;

  return (
    <>
      <TooltipPeople {...voice} />

      {isMuted(settings) && (
        <Text className={hasPeople ? styles.afterPeople : undefined} variant="body-xs/medium" color="text-muted">
          {formatMuteEnd(settings) ?? intl.string(t.FORM_LABEL_MUTED)}
        </Text>
      )}
    </>
  );
};

export const GuildTooltip = ({ guild }: { guild: Guild }) => {
  const isViewingRoles = useClientStore('viewedRoles', ({ roleIds }) => roleIds[guild.id] !== undefined);
  const isPaused = hasGuildFeature(guild, GuildFeature.InvitesDisabled) || !!getIncidents(guild)?.invitesPausedUntil;

  return (
    <>
      <div className={styles.title}>
        <GuildBadge className={styles.badge} guild={getBadgeGuild(guild)} />
        <span className={styles.name}>{guild.name}</span>
      </div>

      {isPaused && (
        <Text className={styles.paused} variant="body-sm/medium" color="text-default">
          {intl.string(t.INVITES_DISABLED_TOOLTIP)}
        </Text>
      )}

      {isViewingRoles ? (
        <Text className={styles.viewedRoles} variant="body-xs/normal" color="text-default">
          {intl.string(t.VIEW_AS_ROLES_MENTIONS_WARNING)}
        </Text>
      ) : (
        <GuildActivity guild={guild} />
      )}
    </>
  );
};
