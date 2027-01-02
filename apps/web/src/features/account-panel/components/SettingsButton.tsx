import { intl, t } from '@discord/i18n';
import { useState, type ComponentType, type MouseEvent } from 'react';
import { openSettings } from '@/features/settings';
import { PanelButton } from '@/shared/components/PanelButton';
import { useHoverIcon } from '@/shared/hooks/useAnimatedIcon';
import { useContextMenu, type ContextMenuProps } from '@/shared/hooks/useContextMenu';
import { SETTINGS } from '@/shared/lib/iconAnimations';

export const SettingsButton = () => {
  const { icon, hoverProps } = useHoverIcon(SETTINGS);
  const [SettingsMenu, setSettingsMenu] = useState<ComponentType<ContextMenuProps> | null>(null);

  const { openContextMenuAt, contextMenu } = useContextMenu((props) => SettingsMenu && <SettingsMenu {...props} />);

  /** The menu knows all settings, so it only loads when it's opened. Its place depends on its size. */
  const openMenu = async (event: MouseEvent<HTMLElement>) => {
    const { clientX, clientY } = event;

    event.preventDefault();

    const module = await import('@/features/settings/components/menu/SettingsMenu');

    setSettingsMenu(() => module.SettingsMenu);
    openContextMenuAt(clientX, clientY);
  };

  return (
    <>
      <PanelButton
        label={intl.string(t.USER_SETTINGS)}
        onClick={() => openSettings()}
        onContextMenu={(event) => void openMenu(event)}
        {...hoverProps}
      >
        {icon}
      </PanelButton>

      {contextMenu}
    </>
  );
};
