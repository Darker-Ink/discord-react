import { createTextHook, intl } from '@discord-react/intl';
import { createManaText } from '@/features/language/lib/mana/mana';

/** The part that discord-mana's AppRoot takes itself. */
export const useManaLanguage = createTextHook(() => ({ i18n: createManaText(), locale: intl.currentLocale }));
