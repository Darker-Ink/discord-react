import { intl, t } from '@discord-react/intl';
import { CircleXIcon, Clickable, FocusRing, HiddenVisually, Text, useCharacterLimitAnnouncement } from 'discord-mana';
import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { useAutoHeight } from '@/features/users/hooks/useAutoHeight';
import { MAX_STATUS_LENGTH, type CustomStatus } from '@/features/users/lib/customStatus';
import { StatusEmojiButton } from './StatusEmojiButton';
import styles from './StatusField.module.css';

interface StatusFieldProps extends Pick<CustomStatus, 'text' | 'emoji'> {
  placeholder: string;
  onChangeText: (text: string) => void;
  onChangeEmoji: (emoji: CustomStatus['emoji']) => void;
  onSubmit: () => void;
}

export const StatusField = ({ text, emoji, placeholder, onChangeText, onChangeEmoji, onSubmit }: StatusFieldProps) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  const inputId = useId();
  const limitId = useId();

  useAutoHeight(ref, text);

  useCharacterLimitAnnouncement({
    currentLength: text.length,
    maxLength: MAX_STATUS_LENGTH,
    message: intl.string(t.CHARACTER_COUNT_LIMIT_REACHED),
  });

  useEffect(() => {
    const element = ref.current;

    element?.focus();
    element?.setSelectionRange(element.value.length, element.value.length);
  }, []);

  const clear = () => {
    onChangeText('');
    onChangeEmoji(null);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();

    if (!event.shiftKey) {
      onSubmit();
    }
  };

  return (
    <div className={styles.group}>
      <label htmlFor={inputId}>
        <Text tag="span" variant="heading-sm/semibold">
          {intl.string(t.CUSTOM_STATUS_LABEL_STATUS)}
        </Text>
      </label>

      <div className={styles.field}>
        <HiddenVisually id={limitId}>
          {intl.formatToPlainString(t.MAXIMUM_LENGTH, { maxLength: MAX_STATUS_LENGTH })}
        </HiddenVisually>

        <StatusEmojiButton emoji={emoji} onChange={onChangeEmoji} />

        <FocusRing>
          <textarea
            ref={ref}
            id={inputId}
            className={styles.input}
            rows={1}
            maxLength={MAX_STATUS_LENGTH}
            placeholder={placeholder}
            value={text}
            aria-describedby={limitId}
            onChange={(event) => onChangeText(event.currentTarget.value)}
            onKeyDown={handleKeyDown}
          />
        </FocusRing>

        {(text || emoji) && (
          <Clickable
            className={styles.clear}
            aria-label={intl.string(t.CUSTOM_STATUS_CLEAR_CUSTOM_STATUS_A11Y_LABEL)}
            onClick={clear}
          >
            <CircleXIcon size="custom" width={16} height={16} color="var(--interactive-text-default)" />
          </Clickable>
        )}
      </div>
    </div>
  );
};
