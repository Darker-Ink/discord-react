import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** What's on, next to and under people's names. */
export const names = defineSettings({
  id: 'names',
  title: t.CLIENT_SETTINGS_NAMES,
  settings: {
    fonts: toggle({
      label: t.CLIENT_SETTING_NAME_FONTS,
      description: t.CLIENT_SETTING_NAME_FONTS_DESCRIPTION,
      default: true,
    }),

    effects: toggle({
      label: t.CLIENT_SETTING_NAME_EFFECTS,
      description: t.CLIENT_SETTING_NAME_EFFECTS_DESCRIPTION,
      default: true,
    }),

    roleGradients: toggle({
      label: t.CLIENT_SETTING_ROLE_GRADIENTS,
      description: t.CLIENT_SETTING_ROLE_GRADIENTS_DESCRIPTION,
      default: true,
    }),

    roleIcons: toggle({
      label: t.CLIENT_SETTING_ROLE_ICONS,
      description: t.CLIENT_SETTING_ROLE_ICONS_DESCRIPTION,
      default: true,
    }),

    clanTags: toggle({
      label: t.CLIENT_SETTING_SERVER_TAGS,
      description: t.CLIENT_SETTING_SERVER_TAGS_DESCRIPTION,
      default: true,
    }),

    boostIcons: toggle({
      label: t.CLIENT_SETTING_BOOST_ICONS,
      description: t.CLIENT_SETTING_BOOST_ICONS_DESCRIPTION,
      default: true,
    }),

    customStatuses: toggle({
      label: t.CLIENT_SETTING_CUSTOM_STATUSES,
      description: t.CLIENT_SETTING_CUSTOM_STATUSES_DESCRIPTION,
      default: true,
    }),

    activities: toggle({
      label: t.CLIENT_SETTING_NAME_ACTIVITIES,
      description: t.CLIENT_SETTING_NAME_ACTIVITIES_DESCRIPTION,
      default: true,
    }),
  },
});
