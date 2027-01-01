import { useRef, type MouseEvent } from 'react';
import {
  CircleXIcon,
  Clickable,
  Emoji,
  EmojiButton,
  EmojiIntention,
  Field,
  InputField,
  Text,
  convertSurrogateToName,
  type PopoutTriggerProps,
} from 'discord-mana';
import { intl, t } from '@discord/i18n';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import type { RelatedEmoji } from '@/features/server-settings/lib/relatedEmoji';
import { useDefaultChannel } from '@/shared/hooks/useDefaultChannel';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';
import styles from './RelatedEmojiField.module.css';

interface RelatedEmojiFieldProps {
  value: RelatedEmoji | null;
  onChange: (emoji: RelatedEmoji | null) => void;
  isRequired?: boolean;
  errorMessage?: string;
  guildId?: string;
}

const getShortcode = ({ id, name }: RelatedEmoji) => (id ? `:${name}:` : convertSurrogateToName(name));

/** The box around the button opens the picker too, and would close it again. */
const openOnce = (event: MouseEvent<HTMLElement>, open: PopoutTriggerProps['onClick']) => {
  event.stopPropagation();
  open(event);
};

/** The emoji that a sticker or sound is found by. */
export const RelatedEmojiField = ({ value, onChange, isRequired, errorMessage, guildId }: RelatedEmojiFieldProps) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const picker = useEmojiPicker(useDefaultChannel(guildId));

  return (
    <Field
      label={intl.string(t.GUILD_STICKER_UPLOAD_RELATED_EMOJI_TITLE)}
      required={isRequired}
      errorMessage={errorMessage}
    >
      <EmojiPopout
        {...picker}
        targetRef={boxRef}
        position="top"
        pickerIntention={EmojiIntention.SOUNDBOARD}
        guildId={guildId}
        onSelect={({ id, name, animated }) => onChange({ id, name, animated })}
      >
        {({ onClick, 'aria-controls': controls }, { isShown }) => (
          <InputField ref={boxRef} className={styles.box} onClick={onClick}>
            {value ? (
              <Clickable
                className={styles.chosen}
                aria-label={intl.string(t.GUILD_STICKER_UPLOAD_RELATED_EMOJI_TITLE)}
                aria-expanded={isShown}
                aria-controls={controls}
                onClick={(event) => openOnce(event, onClick)}
              >
                <Emoji emojiId={value.id} emojiName={value.name} animated={value.animated} alt="" />
              </Clickable>
            ) : (
              <EmojiButton
                active={isShown}
                aria-label={intl.string(t.GUILD_STICKER_UPLOAD_RELATED_EMOJI_TITLE)}
                aria-controls={controls}
                focusProps={{}}
                onClick={(event) => openOnce(event, onClick)}
              />
            )}

            <Text variant="body-md/normal" color={value ? 'text-default' : 'text-muted'} lineClamp={1}>
              {value ? getShortcode(value) : intl.string(t.GUILD_STICKER_UPLOAD_RELATED_EMOJI_PLACEHOLDER)}
            </Text>

            {value && (
              <Clickable
                className={styles.clear}
                aria-label={intl.string(t.REMOVE)}
                onClick={(event) => {
                  event.stopPropagation();
                  onChange(null);
                }}
              >
                <CircleXIcon size="xs" color="currentColor" />
              </Clickable>
            )}
          </InputField>
        )}
      </EmojiPopout>
    </Field>
  );
};
