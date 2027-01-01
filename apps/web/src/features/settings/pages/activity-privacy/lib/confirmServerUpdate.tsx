import { ActivityRestriction } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { defineConfirm } from '@/features/modals';
import { AffectedServersCard } from '@/features/settings/components/common/AffectedServersCard';
import { updateServers, type AffectedServers } from '@/features/settings/lib/affectedServers';

const SETTING_NAMES = {
  [ActivityRestriction.ACTIVITY_STATUS_UNSET]: t.ACTIVITY_PRIVACY_FRIENDS_AND_ALL_SERVERS,
  [ActivityRestriction.ACTIVITY_STATUS_OFF]: t.ACTIVITY_PRIVACY_FRIENDS_AND_ALL_SERVERS,
  [ActivityRestriction.ACTIVITY_STATUS_ON_FOR_LARGE_GUILDS]: t.ACTIVITY_PRIVACY_FRIENDS_AND_SMALL_SERVERS,
  [ActivityRestriction.ACTIVITY_STATUS_ON]: t.ACTIVITY_PRIVACY_FRIENDS_ONLY,
};

interface ServerUpdate {
  affected: AffectedServers;

  /** The new default. */
  setting: ActivityRestriction;
}

/** Asks whether the servers the user is in follow the new default too. */
export const confirmServerUpdate = defineConfirm<ServerUpdate>(({ affected, setting }) => {
  const { isRestricting } = affected;
  const settingName = intl.string(SETTING_NAMES[setting]).toLowerCase();

  return {
    variant: 'primary',

    title: intl.string(
      isRestricting ? t.ACTIVITY_PRIVACY_UPSELL_TURN_OFF_TITLE : t.ACTIVITY_PRIVACY_UPSELL_TURN_ON_TITLE,
    ),

    subtitle: intl.format(
      isRestricting ? t.ACTIVITY_PRIVACY_UPSELL_TURN_OFF_DESC : t.ACTIVITY_PRIVACY_UPSELL_TURN_ON_DESC,
      { settingName },
    ),

    confirmText: intl.string(isRestricting ? t.ACTIVITY_PRIVACY_UPSELL_TURN_OFF : t.ACTIVITY_PRIVACY_UPSELL_TURN_ON),
    cancelText: intl.string(t.ACTIVITY_PRIVACY_UPSELL_NOT_NOW),
    children: <AffectedServersCard {...affected} />,

    onConfirm: () => {
      updateServers(affected);

      showToast({
        variant: 'success',

        text: intl.string(
          isRestricting ? t.ACTIVITY_PRIVACY_UPSELL_SERVERS_SYNCED : t.ACTIVITY_PRIVACY_UPSELL_ACTIVITY_TURNED_ON,
        ),
      });
    },
  };
});
