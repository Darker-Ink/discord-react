import { TypingAnimation, TypingSuggestion } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { DiceIcon, IconButton, RetryIcon, Select, Text, TextButton, Tooltip, type IconButtonProps } from 'discord-mana';
import { useRef } from 'react';
import { useAutosave } from '@/features/typing-indicator/hooks/useAutosave';
import { useTypingStyleForm } from '@/features/typing-indicator/hooks/useTypingStyleForm';
import { getAnimationOptions, getSuggestionOptions } from '@/features/typing-indicator/lib/options';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { getDisplayName } from '@/shared/lib/names';
import { EmojiSlots } from './EmojiSlots';
import { InputPreview } from './InputPreview';
import { StyleRow } from './StyleRow';
import styles from './TypingIndicatorEditor.module.css';

const PreviewAction = ({ label, icon, onClick }: { label: string } & Pick<IconButtonProps, 'icon' | 'onClick'>) => (
  <Tooltip text={label} ariaHidden>
    <IconButton icon={icon} variant="icon-only" size="sm" aria-label={label} onClick={onClick} />
  </Tooltip>
);

/** Where the user makes their own typing indicator. Without Nitro they can try it, but nothing is saved. */
export const TypingIndicatorEditor = () => {
  const user = useCurrentUser();
  const canSave = useNitroFeature('typingIndicator');
  const form = useTypingStyleForm();
  const emojiPicker = useEmojiPicker();
  const firstSlotRef = useRef<HTMLDivElement>(null);

  useAutosave(form.style, canSave);

  if (!user) {
    return null;
  }

  // The button is gone then.
  const resetEmojis = () => {
    form.resetEmojis();
    firstSlotRef.current?.focus();
  };

  return (
    <div className={styles.editor}>
      <div className={styles.preview}>
        <Text variant="body-md/medium" color="text-strong">
          {intl.string(t.PREVIEW)}
        </Text>

        <InputPreview style={form.style} name={getDisplayName(user)}>
          <PreviewAction label={intl.string(t.CUSTOM_TYPING_INDICATOR_RESET)} icon={RetryIcon} onClick={form.reset} />

          <PreviewAction
            label={intl.string(t.CUSTOM_TYPING_INDICATOR_SURPRISE_ME)}
            icon={DiceIcon}
            onClick={() => form.surprise(emojiPicker.guilds)}
          />
        </InputPreview>
      </div>

      <div className={styles.rows}>
        <StyleRow
          title={intl.string(t.CUSTOM_TYPING_INDICATOR_EMOJIS)}
          description={intl.string(t.CUSTOM_TYPING_INDICATOR_EMOJIS_DESCRIPTION)}
          action={
            form.hasAllEmojis && (
              <TextButton
                text={intl.string(t.CUSTOM_TYPING_INDICATOR_RESET)}
                aria-label={intl.string(t.CUSTOM_TYPING_INDICATOR_RESET_EMOJIS_A11Y_LABEL)}
                textVariant="body-sm/normal"
                onClick={resetEmojis}
              />
            )
          }
        >
          <EmojiSlots firstSlotRef={firstSlotRef} emojis={form.slots} picker={emojiPicker} onChange={form.setEmoji} />
        </StyleRow>

        <StyleRow
          title={intl.string(t.CUSTOM_TYPING_INDICATOR_ANIMATION)}
          description={intl.string(t.CUSTOM_TYPING_INDICATOR_ANIMATION_DESCRIPTION)}
        >
          <Select
            label={intl.string(t.CUSTOM_TYPING_INDICATOR_ANIMATION)}
            hideLabel
            selectionMode="single"
            value={form.animation}
            options={getAnimationOptions()}
            onSelectionChange={(animation) => form.setAnimation(animation ?? TypingAnimation.None)}
            disabled={!form.hasAllEmojis}
            fullWidth
          />
        </StyleRow>

        <StyleRow
          title={intl.string(t.CUSTOM_TYPING_INDICATOR_TYPING_TEXT_LABEL)}
          description={intl.string(t.CUSTOM_TYPING_INDICATOR_TYPING_TEXT_DESCRIPTION)}
        >
          <Select
            label={intl.string(t.CUSTOM_TYPING_INDICATOR_TYPING_TEXT_LABEL)}
            hideLabel
            selectionMode="single"
            value={form.suggestion}
            options={getSuggestionOptions(form.suggestion)}
            onSelectionChange={(suggestion) => form.setSuggestion(suggestion ?? TypingSuggestion.Typing)}
            fullWidth
          />
        </StyleRow>
      </div>
    </div>
  );
};
