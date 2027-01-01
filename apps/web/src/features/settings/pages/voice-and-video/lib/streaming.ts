import { t } from '@discord/i18n';
import { category, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting, inverted } from '@/features/settings/lib/values';

export const streamingCategory = category({
  key: 'streaming_category',
  title: t.SETTINGS_STREAMING,

  items: [
    toggle({
      key: 'streaming_show_stream_previews',
      title: t.USER_SETTINGS_SHOW_STREAM_PREVIEWS,
      description: t.USER_SETTINGS_SHOW_STREAM_PREVIEWS_DESC,
      ...inverted(accountSetting('disableStreamPreviews')),
    }),
  ],
});
