import { intl, t, useLocale } from '@discord/i18n';
import type { SettingsNode } from './types';

interface ItemTitleProps {
  item: SettingsNode;

  /** It starts the sentence. */
  isFirst?: boolean;
}

const ItemTitle = ({ item, isFirst = false }: ItemTitleProps) => {
  const title = item.useTitle();
  const locale = useLocale();

  if (typeof title !== 'string') {
    return title;
  }

  const rest = title.toLocaleLowerCase(locale);

  return isFirst ? title.charAt(0).toLocaleUpperCase(locale) + rest.slice(1) : rest;
};

/** What's in an accordion with more than two settings: "First one, second one, and more". */
export const describeItems = ([first, second]: [SettingsNode, SettingsNode, ...SettingsNode[]]) =>
  intl.format(t.USER_SETTINGS_COLLAPSIBLE_SUBTITLE_TWO_AND_MORE_SETTINGS, {
    settingOneHook: (_text, key) => <ItemTitle key={key} item={first} isFirst />,
    settingTwoHook: (_text, key) => <ItemTitle key={key} item={second} />,
  });
