import { t } from '@discord-react/intl';
import { getSettingsGroups } from '@discord-react/settings';
import { MagicWandIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { createGroupCategory } from './createGroupCategory';

/** What only this client has. Every group of settings is a category. */
export const createExtrasPage = () =>
  page({
    key: 'client_extras_panel',
    title: t.CLIENT_SETTINGS_EXTRAS,
    icon: MagicWandIcon,

    items: getSettingsGroups()
      .filter(({ hasOwnPage }) => !hasOwnPage)
      .map(createGroupCategory)
      .filter(({ items }) => items.length > 0),
  });
