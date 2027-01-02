import { intl, t } from '@discord/i18n';
import { Clickable, Menu, MenuItem, MoreHorizontalIcon, Popout } from 'discord-mana';
import { useRef } from 'react';
import { turnOnPlugins, type InstalledPlugin } from '@/features/plugins';
import { confirmRemove } from '@/features/settings/pages/client/lib/pluginModals';

interface PluginMenuProps {
  plugin: InstalledPlugin;
  className: string;
}

export const PluginMenu = ({ plugin: { file, info, isOn }, className }: PluginMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const name = info?.name ?? file;

  return (
    <Popout
      targetElementRef={ref}
      position="bottom"
      align="right"
      renderPopout={({ closePopout }) => (
        <Menu navId="plugin-menu" aria-label={name} onClose={closePopout} onSelect={undefined}>
          {isOn && (
            <MenuItem
              id="reload"
              label={intl.string(t.CLIENT_PLUGIN_RELOAD)}
              action={() => void turnOnPlugins([file])}
            />
          )}

          <MenuItem
            id="remove"
            label={intl.string(t.REMOVE)}
            color="danger"
            action={() => void confirmRemove.open({ file, name })}
          />
        </Menu>
      )}
    >
      {(props) => (
        <Clickable {...props} ref={ref} className={className} aria-label={intl.string(t.MORE)}>
          <MoreHorizontalIcon size="xs" color="currentColor" />
        </Clickable>
      )}
    </Popout>
  );
};
