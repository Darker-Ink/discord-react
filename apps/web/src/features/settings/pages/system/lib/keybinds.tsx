import { intl, t } from '@discord/i18n';
import { Button, PlusSmallIcon } from 'discord-mana';
import { addKeybind, pauseKeybinds } from '@/features/keybinds';
import { category, custom } from '@/features/settings/lib/nodes/define';
import { CustomKeybinds } from '@/features/settings/pages/system/components/keybinds/CustomKeybinds';
import { DefaultKeybinds } from '@/features/settings/pages/system/components/keybinds/DefaultKeybinds';

const IS_DESKTOP = window.desktop !== undefined;

const customKeybinds = custom({
  key: 'custom_keybinds_setting',
  getSearchTerms: () => [intl.string(t.USER_SETTINGS_KEYBINDS_CUSTOM_KEYBINDS_TITLE)],
  Component: CustomKeybinds,
});

export const customKeybindsCategory = category({
  key: 'system_custom_keybinds_category',
  title: t.USER_SETTINGS_KEYBINDS_CUSTOM_KEYBINDS_TITLE,
  description: t.USER_SETTINGS_KEYBINDS_CUSTOM_KEYBINDS_DESCRIPTION,
  onShow: pauseKeybinds,

  useNotice: () =>
    IS_DESKTOP
      ? { type: 'info', role: 'none', message: intl.string(t.USER_SETTINGS_KEYBINDS_CUSTOM_KEYBINDS_WARNING) }
      : undefined,

  useTrailing: () =>
    IS_DESKTOP && (
      <Button variant="secondary" icon={PlusSmallIcon} text={intl.string(t.ADD_KEYBIND)} onClick={addKeybind} />
    ),

  items: [customKeybinds],
});

const defaultKeybinds = custom({
  key: 'default_keybinds_setting',
  getSearchTerms: () => [intl.string(t.USER_SETTINGS_KEYBINDS_DEFAULT_KEYBINDS_TITLE)],
  Component: DefaultKeybinds,
});

export const defaultKeybindsCategory = category({
  key: 'system_default_keybinds_category',
  title: t.USER_SETTINGS_KEYBINDS_DEFAULT_KEYBINDS_TITLE,
  items: [defaultKeybinds],
});
