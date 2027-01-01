import { intl, t } from '@discord/i18n';

/** "Ann, Bo, and 3 others are currently in voice". */
export const describePeople = (names: string[]) => {
  const [a = '', b = ''] = names;

  switch (names.length) {
    case 0:
      return intl.string(t.CURRENTLY_IN_VOICE_EMPTY);

    case 1:
      return intl.formatToPlainString(t.CURRENTLY_IN_VOICE_1, { a });

    case 2:
      return intl.formatToPlainString(t.CURRENTLY_IN_VOICE_2, { a, b });

    default:
      return intl.formatToPlainString(t.CURRENTLY_IN_VOICE_2_N, { a, b, n: names.length - 2 });
  }
};
