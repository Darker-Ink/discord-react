import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { toggle } from '@settings/definitions';

/** How messages look, as far as Discord has no setting for it. */
export const messages = defineSettings({
  id: 'messages',
  title: t.MESSAGES,
  settings: {
    timestampSeconds: toggle({
      label: t.CLIENT_SETTING_TIMESTAMP_SECONDS,
      description: t.CLIENT_SETTING_TIMESTAMP_SECONDS_DESCRIPTION,
      default: false,
    }),

    everyTimestamp: toggle({
      label: t.CLIENT_SETTING_EVERY_TIMESTAMP,
      description: t.CLIENT_SETTING_EVERY_TIMESTAMP_DESCRIPTION,
      default: false,
    }),

    quickReactions: toggle({
      label: t.CLIENT_SETTING_QUICK_REACTIONS,
      description: t.CLIENT_SETTING_QUICK_REACTIONS_DESCRIPTION,
      default: true,
    }),

    quickReplies: toggle({
      label: t.CLIENT_SETTING_QUICK_REPLIES,
      description: t.CLIENT_SETTING_QUICK_REPLIES_DESCRIPTION,
      default: true,
    }),

    superReactions: toggle({
      label: t.CLIENT_SETTING_SUPER_REACTIONS,
      description: t.CLIENT_SETTING_SUPER_REACTIONS_DESCRIPTION,
      default: true,
    }),

    jumboEmoji: toggle({
      label: t.CLIENT_SETTING_JUMBO_EMOJI,
      description: t.CLIENT_SETTING_JUMBO_EMOJI_DESCRIPTION,
      default: true,
    }),

    waveButtons: toggle({
      label: t.CLIENT_SETTING_WAVE_BUTTONS,
      description: t.CLIENT_SETTING_WAVE_BUTTONS_DESCRIPTION,
      default: true,
    }),

    newMemberBadges: toggle({
      label: t.CLIENT_SETTING_NEW_MEMBER_BADGES,
      description: t.CLIENT_SETTING_NEW_MEMBER_BADGES_DESCRIPTION,
      default: true,
    }),

    hidesBlocked: toggle({
      label: t.CLIENT_SETTING_HIDE_BLOCKED,
      description: t.CLIENT_SETTING_HIDE_BLOCKED_DESCRIPTION,
      default: false,
    }),
  },
});
