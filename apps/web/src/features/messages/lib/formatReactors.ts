import { intl, t } from '@discord/i18n';

/** By the number of names. `more` is for when other people reacted too. */
const TEXTS = [
  { all: t.REACTION_TOOLTIP_1, more: t.REACTION_TOOLTIP_1_N_INTERACTIVE },
  { all: t.REACTION_TOOLTIP_2, more: t.REACTION_TOOLTIP_2_N_INTERACTIVE },
  { all: t.REACTION_TOOLTIP_3, more: t.REACTION_TOOLTIP_3_N_INTERACTIVE },
];

const BURST_TEXTS = [
  { all: t.BURST_REACTION_TOOLTIP_1, more: t.BURST_REACTION_TOOLTIP_1_N_INTERACTIVE },
  { all: t.BURST_REACTION_TOOLTIP_2, more: t.BURST_REACTION_TOOLTIP_2_N_INTERACTIVE },
  { all: t.BURST_REACTION_TOOLTIP_3, more: t.BURST_REACTION_TOOLTIP_3_N_INTERACTIVE },
];

interface ReactorsOptions {
  /** How many people reacted, also those without a name here. */
  count: number;

  emojiName: string;
  isBurst: boolean;
}

/** ":leaves: reacted by Otto, June, Kit, and 4 others". There has to be a name. The others look like a link. */
export const formatReactors = (names: string[], { count, emojiName, isBurst }: ReactorsOptions) => {
  const [a, b = '', c = ''] = names;
  const { all, more } = (isBurst ? BURST_TEXTS : TEXTS)[names.length - 1];
  const others = Math.max(0, count - names.length);

  // The click is for everything around the text.
  return intl.format(others > 0 ? more : all, { emojiName, a, b, c, n: others, onClick: () => undefined });
};
