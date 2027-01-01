import { getUserSetting } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuCheckboxItem, MenuGroup } from 'discord-mana';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** For a right click on the channel's name in the voice panel. */
export const PanelMenu = ({ onClose }: { onClose: () => void }) => {
  const showsUsers = useClientStore('userSettings', ({ settings }) => {
    return getUserSetting(settings, 'rtcPanelShowVoiceStates');
  });

  return (
    <Menu navId="rtc-channel" aria-label={intl.string(t.GENERIC_ACTIONS_MENU_LABEL)} onClose={onClose}>
      <MenuGroup>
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
