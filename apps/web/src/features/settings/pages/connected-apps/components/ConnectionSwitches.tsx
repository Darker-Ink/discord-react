import type { ConnectedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Switch } from 'discord-mana';
import type { useConnectionChanges } from '@/features/settings/pages/connected-apps/hooks/useConnectionChanges';
import { useShownPlatform } from '@/features/settings/pages/connected-apps/hooks/useShownPlatform';
import { getPlatform } from '@/features/settings/pages/connected-apps/lib/platforms';

interface ConnectionSwitchesProps {
  account: ConnectedAccount;
  changes: ReturnType<typeof useConnectionChanges>;
  className: string | undefined;
}

/** What others can see of a connected account, and what it's used for. */
export const ConnectionSwitches = ({ account, changes, className }: ConnectionSwitchesProps) => {
  const platform = getPlatform(account.type);
  const shown = useShownPlatform(account.type);
  const { isVisible, hasVisibleDetails, syncsFriends, showsActivity, save, show } = changes;

  return (
    <div className={className}>
      <Switch
        label={intl.string(t.DISPLAY_ON_PROFILE)}
        checked={isVisible}
        onChange={(visibility) => void show({ visibility })}
      />

      {platform?.hasDetails && (
        <Switch
          label={intl.string(t.DISPLAY_DETAILS_ON_PROFILE)}
          checked={hasVisibleDetails}
          disabled={!isVisible || !account.metadata}
          onChange={(isShown) => void show({ metadata_visibility: isShown })}
        />
      )}

      {platform?.hasActivity && (
        <Switch
          label={intl.formatToPlainString(t.DISPLAY_ACTIVITY, { platform: shown.name })}
          checked={showsActivity}
          onChange={(isShown) => void save({ show_activity: isShown })}
        />
      )}

      {platform?.hasFriends && (
        <Switch
          label={intl.string(t.SYNC_FRIENDS)}
          checked={syncsFriends}
          onChange={(isOn) => void save({ friend_sync: isOn })}
        />
      )}
    </div>
  );
};
