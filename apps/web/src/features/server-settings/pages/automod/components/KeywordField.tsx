import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { FocusRing, Text } from 'discord-mana';
import { useState, type ChangeEvent, type ReactNode } from 'react';
import { readKeywords, writeKeywords } from '@/features/server-settings/pages/automod/lib/keywords';
import { findKeywordError } from '@/features/server-settings/pages/automod/lib/validateRule';
import styles from './KeywordField.module.css';

interface KeywordFieldProps {
  words?: string[];
  onChange: (words: string[]) => void;

  /** How many there can be. */
  limit: number;

  /** In place of how to write the words. */
  hint?: ReactNode;

  /** Darker, for one that's in a folded part. */
  isInset?: boolean;
}

const isPaste = ({ nativeEvent }: ChangeEvent) => (nativeEvent as InputEvent).inputType === 'insertFromPaste';

/** Words with commas or lines between them. */
export const KeywordField = ({ words = [], onChange, limit, hint, isInset }: KeywordFieldProps) => {
  const [text, setText] = useState(() => writeKeywords(words));
  const [error, setError] = useState<string | null>(null);

  const change = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const { value } = event.currentTarget;
    const next = readKeywords(value);

    setText(isPaste(event) && /[\n,]/.test(value) ? writeKeywords(next) : value);
    setError(findKeywordError(next, limit));
    onChange(next);
  };

  return (
    <>
      <div className={styles.field}>
        <FocusRing>
          <textarea
            className={clsx(styles.input, isInset && styles.inset)}
            placeholder={intl.string(t.GUILD_AUTOMOD_KEYWORDS_PLACEHOLDER)}
            value={text}
            onChange={change}
          />
        </FocusRing>

        <Text className={styles.count} variant="body-xs/normal" color="text-muted">
          {words.length} / {limit}
        </Text>
      </div>

      <Text
        className={styles.note}
        variant={error ? 'body-xs/medium' : 'body-xs/normal'}
        color={error ? 'text-feedback-critical' : 'text-default'}
      >
        {error ?? hint ?? intl.string(t.GUILD_AUTOMOD_KEYWORD_ENTRY_HINT)}
      </Text>
    </>
  );
};
