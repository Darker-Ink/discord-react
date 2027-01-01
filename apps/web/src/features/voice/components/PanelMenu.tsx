import { getUserSetting } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup, MenuItem, WindowLaunchIcon } from 'discord-mana';
import { openCallPopout, useIsCallPoppedOut } from '@/features/call';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

/** For a right click on the channel's name in the voice panel. */
export const PanelMenu = ({ onClose }: { onClose: () => void }) => {
  const channel = useChannel(useClientStore('ownVoice', ({ channelId }) => channelId));
  const isPoppedOut = useIsCallPoppedOut();

  const showsUsers = useClientStore('userSettings', ({ settings }) => {
    return getUserSetting(settings, 'rtcPanelShowVoiceStates');
  });

  return (
    <Menu navId="rtc-channel" aria-label={intl.string(t.GENERIC_ACTIONS_MENU_LABEL)} onClose={onClose}>
      <MenuGroup>
        {channel && !isPoppedOut && (
          <MenuItem
            id="popout-call"
            label={intl.string(t.POPOUT_PLAYER)}
            trailingIndicator={{ type: 'icon', icon: WindowLaunchIcon }}
            action={() => openCallPopout(channel)}
          />
        )}

        <MenuCheckboxItem
          id="show-voice-states"
          label={intl.string(t.VOICE_PANEL_SHOW_VOICE_USERS)}
          checked={showsUsers}
          action={() => void client.settings.set('rtcPanelShowVoiceStates', !showsUsers)}
        />
      </MenuGroup>
    </Menu>
  );
};
