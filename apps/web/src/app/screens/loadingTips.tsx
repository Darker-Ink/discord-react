import { intl, t } from '@discord-react/intl';
import { KeyCombo } from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './LoadingScreen.module.css';

const SIMPLE_TIPS = [
  t.ACCESSIBILITY_LOADING_TIP_2,
  t.ACCESSIBILITY_LOADING_TIP_3,
  t.ACCESSIBILITY_LOADING_TIP_4,
  t.ACCESSIBILITY_LOADING_TIP_5,
  t.ACCESSIBILITY_LOADING_TIP_8,
  t.ACCESSIBILITY_LOADING_TIP_13,
  t.ACCESSIBILITY_LOADING_TIP_14,
  t.LOADING_LINE_1,
  t.LOADING_LINE_2,
  t.LOADING_LINE_4,
  t.LOADING_LINE_5,
  t.LOADING_LINE_6,
  t.LOADING_LINE_7,
  t.LOADING_LINE_8,
  t.LOADING_LINE_9,
  t.LOADING_LINE_10,
  t.LOADING_LINE_12,
  t.LOADING_LINE_14,
  t.LOADING_LINE_15,
  t.LOADING_TIP_1,
  t.LOADING_TIP_2,
  t.LOADING_TIP_3,
  t.LOADING_TIP_4,
  t.LOADING_TIP_5,
  t.LOADING_TIP_6,
  t.LOADING_TIP_7,
  t.LOADING_TIP_8,
  t.LOADING_TIP_9,
  t.LOADING_TIP_10,
  t.LOADING_TIP_11,
  t.LOADING_TIP_12,
  t.LOADING_TIP_13,
  t.LOADING_TIP_14,
  t.LOADING_TIP_15,
  t.LOADING_TIP_16,
  t.LOADING_TIP_17,
  t.LOADING_TIP_18,
  t.LOADING_TIP_19,
  t.LOADING_TIP_20,
  t.LOADING_TIP_21,
  t.LOADING_TIP_22,
  t.LOADING_TIP_23,
  t.LOADING_TIP_24,
  t.LOADING_TIP_25,
  t.LOADING_TIP_26,
];

const renderKeys = (shortcut: string) => {
  const Keys = (_content: ReactNode, key: string) => <KeyCombo key={key} className={styles.keys} shortcut={shortcut} />;

  return Keys;
};

const TIPS: (() => ReactNode)[] = [
  ...SIMPLE_TIPS.map((message) => () => intl.string(message)),
  () => intl.format(t.ACCESSIBILITY_LOADING_TIP_6, { tabHook: renderKeys('tab') }),
  () => intl.format(t.ACCESSIBILITY_LOADING_TIP_10, { F6Hook: renderKeys('f6'), tabHook: renderKeys('tab') }),
  () => intl.format(t.LOADING_LINE_13, {}),
  () => intl.format(t.LOADING_TIP_27, { asterisks: '**' }),
  () => intl.format(t.LOADING_KEYBIND_TIP_1, { quickSwitcherHook: renderKeys('mod+k') }),
  () => intl.format(t.LOADING_KEYBIND_TIP_2, { markUnreadHook: renderKeys('alt+click') }),
  () => intl.format(t.LOADING_KEYBIND_TIP_3, { markServerUnreadHook: renderKeys('shift+esc') }),
  () =>
    intl.format(t.LOADING_KEYBIND_TIP_4, {
      navigateUnreadHook: renderKeys('shift+alt+up'),
      downHook: renderKeys('down'),
    }),
  () => intl.format(t.LOADING_KEYBIND_TIP_5, { keyboardShortcutsHook: renderKeys('mod+/') }),
  () => intl.format(t.LOADING_KEYBIND_TIP_6, { messageNewlineHook: renderKeys('shift+return') }),
  () => intl.format(t.LOADING_KEYBIND_TIP_7, { shiftHook: renderKeys('shift') }),
  () => intl.format(t.LOADING_KEYBIND_TIP_8, { upHook: renderKeys('up') }),
];

const ENGLISH_TIPS = [() => intl.string(t.POLLS_MARKETING_EASTER_EGG_LOADING_LINE)];

/** One of Discord's tips, as a function that renders it. */
export const pickLoadingTip = () => {
  const tips = intl.currentLocale.startsWith('en-') ? [...TIPS, ...ENGLISH_TIPS] : TIPS;

  return tips[Math.floor(Math.random() * tips.length)]!;
};
