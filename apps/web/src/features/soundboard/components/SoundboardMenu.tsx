import { getUserSetting, Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Menu, MenuGroup, MenuItem } from 'discord-mana';
import { openServerSettings } from '@/features/server-settings';
import { isPageBuilt } from '@/features/server-settings/lib/pageList';
import { renderVolumeItem } from '@/features/voice/lib/renderVolumeItem';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { client } from '@/shared/lib/client';

interface SoundboardMenuProps {
  guildId: string | undefined;
  onClose: () => void;

  /** The soundboard would be over them. */
  onOpenSettings?: () => void;
}

/** How loud the sounds of others are for the user. */
export const SoundboardMenu = ({ guildId, onClose, onOpenSettings }: SoundboardMenuProps) => {
  const { can } = useGuildPermissions(guildId ?? '');
  const canManage = can(Permissions.CreateGuildExpressions) && can(Permissions.ManageGuildExpressions);

  const volume = useClientStore('userSettings', ({ settings }) => getUserSetting(settings, 'soundboard').volume);

  return (
    <Menu navId="user-context" aria-label={intl.string(t.USER_ACTIONS_MENU_LABEL)} onClose={onClose} onSelect={onClose}>
      <MenuGroup>
        {renderVolumeItem({
          id: 'user-volume',
          label: intl.string(t.USER_SETTINGS_INCOMING_SOUNDBOARD_VOLUME),
          volume,
          onChange: (next) => client.settings.set('soundboard', { volume: next }),
        })}

        {guildId && canManage && (
          <MenuItem
            id="server-settings"
            label={intl.string(t.SERVER_SETTINGS)}
            action={() => {
              openServerSettings(guildId, isPageBuilt('soundboard') ? 'soundboard' : undefined);
              onOpenSettings?.();
            }}
          />
        )}
      </MenuGroup>
    </Menu>
  );
};
