import { intl, t } from '@discord/i18n';
import { AppIconSetting, openAppIconPanel } from '@/features/app-icons';
import { CategoryButton } from '@/features/settings/components/common/CategoryButton';
import { category, custom } from '@/features/settings/lib/nodes/define';

export const appIconCategory = category({
  key: 'appearance_in_app_icon_category',
  title: t.USER_SETTINGS_APPEARANCE_IN_APP_ICON_TITLE,
  description: t.APP_ICON_SETTINGS_DESCRIPTION,

  useTrailing: () => (
    <CategoryButton text={intl.string(t.USER_SETTINGS_DISPLAY_PREVIEW_ICON)} onClick={openAppIconPanel} />
  ),

  items: [
    custom({
      key: 'appearance_in_app_icon',
      getSearchTerms: () => [intl.string(t.USER_SETTINGS_DISPLAY_IN_APP_ICON)],
      Component: AppIconSetting,
    }),
  ],
});
