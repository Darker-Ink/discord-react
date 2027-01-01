import { intl, t } from '@discord/i18n';

/** "Ann, Bo, and 3 others are currently speaking". */
export const describeSpeakers = (names: string[]) => {
  const [a = '', b = ''] = names;

  switch (names.length) {
    case 0:
      return intl.string(t.CURRENTLY_IN_STAGE_EMPTY);

    case 1:
      return intl.formatToPlainString(t.CURRENTLY_IN_STAGE_1, { a });

    case 2:
      return intl.formatToPlainString(t.CURRENTLY_IN_STAGE_2, { a, b });

    default:
      return intl.formatToPlainString(t.CURRENTLY_IN_STAGE_2_N, { a, b, n: names.length - 2 });
  }
};

/** "Ann, and Bo are currently waiting", for a stage that didn't start yet. */
export const describeWaiting = (names: string[]) => {
  const [first = '', second = ''] = names;

  switch (names.length) {
    case 0:
      return '';

    case 1:
      return intl.formatToPlainString(t.STAGE_AUDIENCE_WAITING_ONE, { first });

    case 2:
      return intl.formatToPlainString(t.STAGE_AUDIENCE_WAITING_TWO, { first, second });

    default:
      return intl.formatToPlainString(t.STAGE_AUDIENCE_WAITING_MANY, { first, second, numOthers: names.length - 2 });
  }
};
