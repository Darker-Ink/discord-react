import { intl, t } from '@discord/i18n';
import { category, custom } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { EntranceSounds } from '@/features/settings/pages/voice-and-video/components/entrance/EntranceSounds';
import { helpArticle } from '@/shared/lib/helpArticle';
import { SOUNDBOARD_ARTICLE } from './helpArticles';
import { volumeSlider } from './volumeSlider';

const soundboard = accountSetting('soundboard');

export const soundboardCategory = category({
  key: 'soundboard_category',
  title: t.SOUNDBOARD,

  items: [
    volumeSlider({
      key: 'soundboard_volume_setting',
      title: t.USER_SETTINGS_INCOMING_SOUNDBOARD_VOLUME,

      useDescription: () =>
        intl.format(t.USER_SETTINGS_SOUNDBOARD_VOLUME_DESCRIPTION_WITH_LINK, {
          helpCenterArticle: helpArticle(SOUNDBOARD_ARTICLE),
        }),

      volume: {
        useValue: () => soundboard.useValue().volume,
        setValue: (volume) => soundboard.setValue({ volume }),
      },
    }),
    custom({
      key: 'entrance_sounds_setting',
      getSearchTerms: () => [intl.string(t.CALL_SOUNDS_SETTINGS)],
      Component: EntranceSounds,
    }),
  ],
});
