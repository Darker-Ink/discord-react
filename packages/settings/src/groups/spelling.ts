import { t } from '@discord/i18n';
import { defineSettings } from '@settings/defineSettings';
import { data, flag } from '@settings/definitions';
import { isStringList } from '@settings/isStringList';

/** Only for this device, like in Discord. The menu of text fields changes them. */
export const spelling = defineSettings({
  id: 'spelling',
  title: t.SPELLCHECK,
  hasOwnPage: true,
  settings: {
    isChecked: flag(true),

    /** What the user added to the dictionary, in lower case. */
    learnedWords: data<string[]>({ default: [], isValid: isStringList }),
  },
});
