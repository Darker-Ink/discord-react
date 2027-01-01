import { intl, t } from '@discord/i18n';
import { MenuCheckboxItem, MenuGroup, MenuItem, ScreenArrowIcon, ScreenXIcon } from 'discord-mana';
import { shareScreen, stopSharing } from '@/features/screen-share/lib/shareScreen';
import { client } from '@/shared/lib/client';
import { useOwnStream } from './useOwnStream';
import { useQualityItems } from './useQualityItems';
import { useStreamSettings } from './useStreamSettings';

/**
 * The menu items for the screen that the user shares, or to start with one. Browsers have their own buttons for the
 * rest. Menus read their children, so these can't be components.
 */
export const useOwnStreamItems = () => {
  const isSharing = useOwnStream() !== undefined;
  const { hasSound } = useStreamSettings();
  const { heights, frameRates } = useQualityItems();
  const isDesktop = window.desktop !== undefined;

  if (!isSharing) {
    return (
      <MenuItem
        id="share-your-screen"
        label={intl.string(t.SHARE_YOUR_SCREEN)}
        leadingAccessory={{ type: 'icon', icon: ScreenArrowIcon }}
        action={shareScreen}
      />
    );
  }

  return (
    <>
      <MenuItem
        id="stop-streaming"
        label={intl.string(t.STOP_STREAMING)}
        color="danger"
        leadingAccessory={{ type: 'icon', icon: ScreenXIcon }}
        action={stopSharing}
      />

      {isDesktop && (
        <MenuItem
          id="change-windows"
          label={intl.string(t.SCREENSHARE_CHANGE_STREAM)}
          leadingAccessory={{ type: 'icon', icon: ScreenArrowIcon }}
          action={shareScreen}
        />
      )}

      {isDesktop && (
        <MenuItem id="stream-settings" label={intl.string(t.SCREENSHARE_STREAM_QUALITY)}>
          <MenuGroup label={intl.string(t.SCREENSHARE_FRAME_RATE)}>{frameRates}</MenuGroup>
          <MenuGroup label={intl.string(t.STREAM_RESOLUTION)}>{heights}</MenuGroup>
        </MenuItem>
      )}

      {isDesktop && client.streams.hasOwnSound() && (
        <MenuCheckboxItem
          id="stream-settings-audio-enable"
          label={intl.string(t.SCREENSHARE_SHARE_STREAM_AUDIO)}
          checked={hasSound}
          action={() => client.streams.setSettings({ hasSound: !hasSound })}
        />
      )}
    </>
  );
};
