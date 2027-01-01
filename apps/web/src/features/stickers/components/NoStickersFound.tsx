import { intl, t } from '@discord/i18n';
import { Clickable, Text } from 'discord-mana';
import { NoPickerResults } from '@/shared/components/NoPickerResults/NoPickerResults';
import styles from './NoStickersFound.module.css';

/** Discord's stickers are found by these in every language. */
const SUGGESTIONS = ['laugh', 'wave', 'yes', 'dance', 'sad', 'no', 'hi', 'bye', 'cry', 'ok'];

export const NoStickersFound = ({ onSearch }: { onSearch: (query: string) => void }) => (
  <NoPickerResults text={intl.string(t.NO_STICKER_SEARCH_RESULTS_WITH_SUGGESTIONS)}>
    <div className={styles.suggestions}>
      {SUGGESTIONS.map((suggestion) => (
        <Clickable key={suggestion} className={styles.suggestion} onClick={() => onSearch(suggestion)}>
          <Text variant="body-sm/normal" color="text-default">
            {suggestion}
          </Text>
        </Clickable>
      ))}
    </div>
  </NoPickerResults>
);
