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

    profileFrames: toggle({
      label: t.CLIENT_SETTING_PROFILE_FRAMES,
      description: t.CLIENT_SETTING_PROFILE_FRAMES_DESCRIPTION,
      default: true,
    }),

    profileColors: toggle({
      label: t.CLIENT_SETTING_PROFILE_COLORS,
      description: t.CLIENT_SETTING_PROFILE_COLORS_DESCRIPTION,
      default: true,
    }),

    badges: toggle({
      label: t.CLIENT_SETTING_BADGES,
      description: t.CLIENT_SETTING_BADGES_DESCRIPTION,
      default: true,
    }),

    activities: toggle({
      label: t.CLIENT_SETTING_ACTIVITIES,
      description: t.CLIENT_SETTING_ACTIVITIES_DESCRIPTION,
      default: true,
    }),
  },
});
