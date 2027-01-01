import { t } from '@discord/i18n';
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
      label: t.COLLECTIBLES_AVATAR_DECORATIONS_INDEX_PAGE_HEADER,
      description: t.CLIENT_SETTING_AVATAR_DECORATIONS_DESCRIPTION,
      default: true,
    }),

    profileEffects: toggle({
      label: t.COLLECTIBLES_PROFILE_EFFECTS_INDEX_PAGE_HEADER,
      description: t.CLIENT_SETTING_PROFILE_EFFECTS_DESCRIPTION,
      default: true,
    }),

    nameplates: toggle({
      label: t.COLLECTIBLES_NAMEPLATES_INDEX_PAGE_HEADER,
      description: t.CLIENT_SETTING_NAMEPLATES_DESCRIPTION,
      default: true,
    }),
  },
});
