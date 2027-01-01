import { configureDates, type HourCycle } from 'discord-mana';
import { intl } from './intl';

/** Whether times read "4:20 PM" or "16:20". Without one, it's what's usual in the language. */
export const setHourCycle = (hourCycle?: HourCycle) => {
  Object.values<Intl.DateTimeFormatOptions>(intl.formatConfig.time).forEach((format) => {
    if (hourCycle) {
      format.hourCycle = hourCycle;
    } else {
      delete format.hourCycle;
    }
  });

  configureDates({ hourCycle });
  intl.emitLocaleChange(intl.currentLocale);
};
