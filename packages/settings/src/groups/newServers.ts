import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

export const newServers = defineSettings({
  id: 'newServers',
  title: t.NOTIFICATIONS,
  settings: {
    areMuted: toggle({
      label: t.CLIENT_SETTING_MUTE_NEW_SERVERS,
      description: t.CLIENT_SETTING_MUTE_NEW_SERVERS_DESCRIPTION,
      default: false,
    }),
  },
});
