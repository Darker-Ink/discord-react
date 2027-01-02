import { getIncidents, getRaidAlertSettings, type Guild, type GuildIncidents } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { GlobalBanner, LockIcon } from 'discord-mana';
import { useStore } from 'zustand';
import { openSecurityActions } from '@/features/guilds';
import {
  hasMembersPage,
  MEMBERS_PAGE,
  MEMBERS_PERMISSIONS,
  MODERATOR_PERMISSIONS,
} from '@/features/members/lib/membersPage';
import { hideRaidBars, raidBarStore } from '@/features/members/lib/raidBars';
import { getPauseTexts } from '@/features/members/lib/raidTexts';
import { openServerSettings } from '@/features/server-settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useGuild } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';

const getRaidText = ({ name: guildName }: Guild, { hasRaid }: GuildIncidents) => {
  return intl.formatToPlainString(
    hasRaid ? t.GUILD_ANTIRAID_NAGBAR_RAID_MESSAGE_2_NEW : t.GUILD_ANTIRAID_NAGBAR_DM_RAID_MESSAGE_2_NEW,
    { guildName },
  );
};

/** Tells moderators at the top of the app that a raid seems to go on, or what's paused because of one. */
export const RaidBar = ({ guildId }: { guildId: string | null }) => {
  const guild = useGuild(guildId ?? undefined);
  const { channelId } = useCurrentRoute();
  const { canAny } = useGuildPermissions(guildId ?? '');
  const isOn = useClientStore('userSettings', ({ settings }) => getRaidAlertSettings(settings, guildId ?? '').inApp);

  const incidents = guild && getIncidents(guild);
  const isHidden = useStore(raidBarStore, ({ hiddenUntil }) => hiddenUntil > Date.now());

  if (!guild || !incidents || !isOn || isHidden || !canAny(...MODERATOR_PERMISSIONS)) {
    return null;
  }

  if (incidents.dmsPausedUntil ?? incidents.invitesPausedUntil) {
    return (
      <GlobalBanner
        variant="status"
        type="warning"
        role="status"
        message={getPauseTexts(guild, incidents).note}
        primaryAction={{
          text: intl.string(t.GUILD_ANTIRAID_LOCKDOWN_NAGBAR_ACTION),
          icon: LockIcon,
          onClick: () => openSecurityActions(guild),
        }}
        onDismiss={hideRaidBars}
      />
    );
  }

  const canSeeMembers = canAny(...MEMBERS_PERMISSIONS);

  // The page shows the alert itself.
  const isOnMembersPage = canSeeMembers && channelId === MEMBERS_PAGE && hasMembersPage(guild);

  return (
    <GlobalBanner
      variant="status"
      type="warning"
      role="status"
      message={getRaidText(guild, incidents)}
      primaryAction={
        isOnMembersPage
          ? undefined
          : {
              text: intl.string(t.GUILD_ANTIRAID_NAGBAR_ACTION_VIEW),
              onClick: () => (canSeeMembers ? openServerSettings(guild.id, 'members') : openSecurityActions(guild)),
            }
      }
      onDismiss={hideRaidBars}
    />
  );
};
