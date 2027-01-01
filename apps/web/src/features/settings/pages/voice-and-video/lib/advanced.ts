import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';
import { button, category } from '@/features/settings/lib/nodes/define';
import { client } from '@/shared/lib/client';

const confirmReset = defineConfirm(() => ({
  title: intl.string(t.RESET_VOICE_AND_VIDEO_SETTINGS),
  subtitle: intl.string(t.RESET_VOICE_SETTINGS_BODY),
  confirmText: intl.string(t.OKAY),
  onConfirm: client.voice.resetSettings,
}));

export const advancedCategory = category({
  key: 'voice_and_video_diagnostics_category',
  title: t.VOICE_AND_VIDEO_SETTINGS_ADVANCED,

  items: [
    button({
      key: 'voice_and_video_reset_all_settings',
      title: t.USER_SETTINGS_RESET_VOICE_VIDEO_SETTINGS_LABEL,
      description: t.USER_SETTINGS_RESET_VOICE_VIDEO_SETTINGS_DESCRIPTION,
      useLabel: () => intl.string(t.RESET),
      useVariant: () => 'critical-secondary',
      onClick: () => void confirmReset.open(),
    }),
  ],
});
