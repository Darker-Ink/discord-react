import { t } from '@discord-react/intl';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

export const profiles = defineSettings({
  id: 'profiles',
  title: t.CLIENT_SETTINGS_PROFILES,
  settings: {
    clanTags: toggle({
      label: t.CLIENT_SETTING_SERVER_TAGS,
      description: t.CLIENT_SETTING_SERVER_TAGS_DESCRIPTION,
      default: true,
    }),

    avatarDecorations: toggle({
      label: t.CLIENT_SETTING_AVATAR_DECORATIONS,
      description: t.CLIENT_SETTING_AVATAR_DECORATIONS_DESCRIPTION,
      default: true,
    }),

    profileEffects: toggle({
      label: t.CLIENT_SETTING_PROFILE_EFFECTS,
      description: t.CLIENT_SETTING_PROFILE_EFFECTS_DESCRIPTION,
      default: true,
    }),

    nameplates: toggle({
      label: t.CLIENT_SETTING_NAMEPLATES,
      description: t.CLIENT_SETTING_NAMEPLATES_DESCRIPTION,
      default: true,
    }),

    displayNameStyles: toggle({
      label: t.DISPLAY_NAME_STYLES_SETTING_TITLE,
      description: t.CLIENT_SETTING_DISPLAY_NAME_STYLES_DESCRIPTION,
      default: true,
    }),
  },
});
