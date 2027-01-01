import { intl, t } from '@discord-react/intl';
import { category, custom, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { SpeechRate } from '@/features/settings/pages/accessibility/components/SpeechRate';

const speechRate = custom({
  key: 'tts_playback_rate',
  getSearchTerms: () => [intl.string(t.ACCESSIBILITY_SETTINGS_TTS_RATE_LABEL)],
  useIsShown: () => 'speechSynthesis' in window,
  Component: SpeechRate,
});

const imageDescriptions = toggle({
  key: 'chat_inline_media_image_descriptions',
  title: t.ACCESSIBILITY_SETTINGS_SHOW_IMAGE_DESCRIPTIONS_TITLE,
  description: t.IMAGE_DESCRIPTION_HELP,
  ...accountSetting('viewImageDescriptions'),
});

const legacyChatInput = toggle({
  key: 'enable_legacy_chat_input',
  title: t.LEGACY_CHAT_INPUT,
  description: t.LEGACY_CHAT_INPUT_DESCRIPTION,
  ...accountSetting('useLegacyChatInput'),
});

export const audioCategory = category({
  key: 'audio_and_screen_reader_category',
  title: t.ACCESSIBILITY_AUDIO_AND_SCREEN_READER,
  items: [speechRate, imageDescriptions, legacyChatInput],
});
