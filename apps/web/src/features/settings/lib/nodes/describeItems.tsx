import { intl, t } from '@discord/i18n';
import type { SettingsNode } from './types';

interface ItemTitleProps {
  item: SettingsNode;
  getText: (title: string) => string;
}

const ItemTitle = ({ item, getText }: ItemTitleProps) => {
  const title = item.useTitle();

  return typeof title === 'string' ? getText(title) : title;
};

interface DescribeOptions {
  /** How many of them it names, 2 or 3. */
  limit?: number;

  /** In lower case, apart from how it starts. */
  isSentence?: boolean;
}

/** What's in something that's closed: "First One, Second One, and more". */
export const describeItems = (items: SettingsNode[], { limit = 2, isSentence = false }: DescribeOptions = {}) => {
  const locale = intl.currentLocale;

  const createHook = (index: number) => {
    const getText = (title: string) => {
      if (!isSentence) {
        return title;
      }

      const lower = title.toLocaleLowerCase(locale);

      return index === 0 ? title.charAt(0).toLocaleUpperCase(locale) + lower.slice(1) : lower;
    };

    const renderTitle = (_text: unknown, key: string) => <ItemTitle key={key} item={items[index]} getText={getText} />;

    return renderTitle;
  };

  const hooks = { settingOneHook: createHook(0), settingTwoHook: createHook(1), settingThreeHook: createHook(2) };

  if (items.length > limit) {
    return intl.format(
      limit === 2
        ? t.USER_SETTINGS_COLLAPSIBLE_SUBTITLE_TWO_AND_MORE_SETTINGS
        : t.USER_SETTINGS_COLLAPSIBLE_SUBTITLE_THREE_AND_MORE_SETTINGS,
      hooks,
    );
  }

  switch (items.length) {
    case 1:
      return intl.format(t.USER_SETTINGS_COLLAPSIBLE_SUBTITLE_ONE_SETTING, hooks);

    case 2:
      return intl.format(t.USER_SETTINGS_COLLAPSIBLE_SUBTITLE_TWO_SETTINGS, hooks);

    default:
      return intl.format(t.USER_SETTINGS_COLLAPSIBLE_SUBTITLE_THREE_SETTINGS, hooks);
  }
};
