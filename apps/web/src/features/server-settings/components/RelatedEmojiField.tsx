import { useRef } from 'react';
import {
  CircleXIcon,
  Clickable,
  Emoji,
  EmojiIntention,
  Field,
  IconButton,
  InputField,
  ReactionIcon,
  Text,
  convertSurrogateToName,
  type EmojiPickerGuild,
} from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import type { RelatedEmoji } from '@/features/server-settings/lib/relatedEmoji';
import styles from './RelatedEmojiField.module.css';

interface RelatedEmojiFieldProps {
  value: RelatedEmoji | null;
  onChange: (emoji: RelatedEmoji | null) => void;
  isRequired?: boolean;
  guildId?: string;
  emojiGuilds?: EmojiPickerGuild[];
}

const getShortcode = ({ id, name }: RelatedEmoji) => (id ? `:${name}:` : convertSurrogateToName(name));

/** The emoji that a sticker or sound is found by. */
export const RelatedEmojiField = ({ value, onChange, isRequired, guildId, emojiGuilds }: RelatedEmojiFieldProps) => {
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <Field label={intl.string(t.GUILD_STICKER_UPLOAD_RELATED_EMOJI_TITLE)} required={isRequired}>
      <EmojiPopout
        targetRef={boxRef}
        position="top"
        pickerIntention={EmojiIntention.SOUNDBOARD}
        guildId={guildId}
        guilds={emojiGuilds}
        onSelect={({ id, name, animated }) => onChange({ id, name, animated })}
      >
        {(trigger) => (
          <InputField ref={boxRef} className={styles.box}>
            <Clickable
              {...trigger}
              className={styles.button}
              aria-label={intl.string(t.GUILD_STICKER_UPLOAD_RELATED_EMOJI_TITLE)}
            >
              {value ? (
                <Emoji className={styles.emoji} emojiId={value.id} emojiName={value.name} animated={value.animated} />
              ) : (
                <ReactionIcon size="sm" color="currentColor" />
              )}

              <Text variant="body-md/normal" color={value ? 'text-default' : 'text-muted'} lineClamp={1}>
                {value ? getShortcode(value) : intl.string(t.GUILD_STICKER_UPLOAD_RELATED_EMOJI_PLACEHOLDER)}
              </Text>
            </Clickable>

            {value && !isRequired && (
              <div className={styles.clearButton}>
                <IconButton
                  type="button"
                  icon={CircleXIcon}
                  size="sm"
                  variant="icon-only"
                  aria-label={intl.string(t.CLEAR)}
                  onClick={() => onChange(null)}
                />
              </div>
            )}
          </InputField>
        )}
      </EmojiPopout>
    </Field>
  );
};
