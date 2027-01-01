import type { OnboardingOption } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, DragIcon, Emoji, Text } from 'discord-mana';
import { useIsEmojiMissing } from '@/features/server-settings/pages/onboarding/hooks/useIsEmojiMissing';
import styles from './EditableAnswer.module.css';

interface AnswerCardProps {
  answer: OnboardingOption;
  hasError: boolean;
  onClick: () => void;
}

export const AnswerCard = ({ answer, hasError, onClick }: AnswerCardProps) => {
  const { title, description, emoji } = answer;
  const isEmojiMissing = useIsEmojiMissing(emoji);

  return (
    <Clickable className={clsx(styles.card, (hasError || isEmojiMissing) && styles.invalid)} onClick={onClick}>
      <div className={styles.handle}>
        <DragIcon size="xs" color="currentColor" />
      </div>

      <div className={styles.content}>
        <div className={styles.emoji}>
          {(emoji?.id || emoji?.name) && !isEmojiMissing && (
            <Emoji
              className={styles.picture}
              emojiId={emoji.id}
              emojiName={emoji.name}
              animated={emoji.animated}
              autoplay
            />
          )}
        </div>

        <div className={styles.texts}>
          <Text variant="body-md/medium" color="text-strong" lineClamp={1}>
            {title}
          </Text>

          {description && (
            <Text className={styles.description} variant="body-xs/normal" color="text-default">
              {description}
            </Text>
          )}
        </div>
      </div>

      {isEmojiMissing && (
        <Text variant="body-xs/medium" color="text-feedback-critical">
          {intl.string(t.GUILD_SETTINGS_ONBOARDING_PROMPT_INVALID_EMOJI)}
        </Text>
      )}
    </Clickable>
  );
};
