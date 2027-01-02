import type { TrayAction, TrayState, TrayToggle } from '@discord/core';
import { Menu, type MenuItemConstructorOptions, type NativeImage } from 'electron';
import { openExternalLink } from '@desktop/externalLinks';
import { getShownName } from './shownName';

/** The open source software in Discord's app. */
const ACKNOWLEDGEMENTS = 'https://discord.com/acknowledgements';

const SEPARATOR: MenuItemConstructorOptions = { type: 'separator' };

export interface TrayActions {
  openWindow: () => void;
  checkForUpdates: () => void;

  /** What only the page can do. */
  ask: (action: TrayAction) => void;
}

const createToggle = ({ label, isOn, isDisabled }: TrayToggle, click: () => void): MenuItemConstructorOptions => ({
  type: 'checkbox',
  label,
  checked: isOn,
  enabled: !isDisabled,
  click,
});

/** Windows shows the app's name there, as a click on the icon opens the window. */
const createTitle = (icon: NativeImage, open: string, { openWindow }: TrayActions): MenuItemConstructorOptions =>
  process.platform === 'win32'
    ? { label: getShownName(), icon, enabled: false }
    : { label: open, icon, click: openWindow };

export const createMenu = (icon: NativeImage, { labels, call }: TrayState, actions: TrayActions) => {
  const items: MenuItemConstructorOptions[] = [createTitle(icon, labels.open, actions), SEPARATOR];

  if (call) {
    items.push(
      createToggle(call.mute, () => actions.ask('toggleMute')),
      createToggle(call.deafen, () => actions.ask('toggleDeafen')),
      { label: call.settings, click: () => actions.ask('openVoiceSettings') },
      SEPARATOR,
    );
  }

  // Macs have these in the menu of the app.
  if (process.platform !== 'darwin') {
    items.push(
      { label: labels.checkForUpdates, click: actions.checkForUpdates },
      { label: labels.acknowledgements, click: () => openExternalLink(ACKNOWLEDGEMENTS) },
      SEPARATOR,
    );
  }

  return Menu.buildFromTemplate([...items, { label: labels.quit, role: 'quit' }]);
};
