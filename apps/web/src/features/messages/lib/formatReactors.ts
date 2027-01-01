import { intl, t } from '@discord-react/intl';

/** By the number of names. `more` is for when other people reacted too. */
const TEXTS = [
  { all: t.REACTION_TOOLTIP_1, more: t.REACTION_TOOLTIP_1_N },
  { all: t.REACTION_TOOLTIP_2, more: t.REACTION_TOOLTIP_2_N },
  { all: t.REACTION_TOOLTIP_3, more: t.REACTION_TOOLTIP_3_N },
];

const BURST_TEXTS = [
  { all: t.BURST_REACTION_TOOLTIP_1, more: t.BURST_REACTION_TOOLTIP_1_N },
  { all: t.BURST_REACTION_TOOLTIP_2, more: t.BURST_REACTION_TOOLTIP_2_N },
  { all: t.BURST_REACTION_TOOLTIP_3, more: t.BURST_REACTION_TOOLTIP_3_N },
];

interface ReactorsOptions {
  /** How many people reacted, also those without a name here. */
  count: number;

  emojiName: string;
  isBurst: boolean;
}

/** ":leaves: reacted by Otto, June, Kit, and 4 others". There has to be a name. */
export const formatReactors = (names: string[], { count, emojiName, isBurst }: ReactorsOptions) => {
  const shown = names.slice(0, TEXTS.length);
  const [a, b = '', c = ''] = shown;
  const { all, more } = (isBurst ? BURST_TEXTS : TEXTS)[shown.length - 1];
  const others = Math.max(0, count - shown.length);

  return intl.formatToPlainString(others > 0 ? more : all, { emojiName, a, b, c, n: others });
};
