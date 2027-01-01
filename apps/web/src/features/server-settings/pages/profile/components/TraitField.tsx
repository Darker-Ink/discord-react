import { intl, t } from '@discord/i18n';
import {
  convertNameToSurrogate,
  Emoji,
  EmojiButton,
  EmojiIntention,
  TextInput,
  type EmojiPickerSelectedEmoji,
} from 'discord-mana';
import { useRef } from 'react';
import type { TraitSlot } from '@/features/server-settings/pages/profile/lib/profileValues';
import { EmojiPopout } from '@/shared/components/EmojiButton';
import { useEmojiPicker } from '@/shared/hooks/useEmojiPicker';

const MAX_LENGTH = 24;

const EMPTY: TraitSlot = { label: '', emoji_id: undefined, emoji_name: undefined, emoji_animated: undefined };

/** Discord saves the name of a standard emoji, not the emoji itself. */
const toTraitEmoji = ({ id, name, names, animated }: EmojiPickerSelectedEmoji): Partial<TraitSlot> => ({
  emoji_id: id ?? undefined,
  emoji_name: id ? name : (names?.[0] ?? name),
  emoji_animated: animated,
});

const TraitEmoji = ({ emoji_id: id, emoji_name: name = '', emoji_animated: isAnimated }: TraitSlot) => (
  <Emoji emojiId={id} emojiName={id ? name : convertNameToSurrogate(name ?? '', name ?? '')} animated={isAnimated} />
);

interface TraitFieldProps {
  guildId: string;
  trait: TraitSlot;
  number: number;
  disabled: boolean;
  onChange: (changes: Partial<TraitSlot>) => void;
}

/** A word or two, with an emoji. */
export const TraitField = ({ guildId, trait, number, disabled, onChange }: TraitFieldProps) => {
  const ref = useRef<HTMLElement>(null);
  const picker = useEmojiPicker();
  const hasEmoji = Boolean(trait.emoji_id ?? trait.emoji_name);
  const emoji = hasEmoji ? <TraitEmoji {...trait} /> : undefined;
  const label = intl.formatToPlainString(t.GUILD_PROFILE_SETTINGS_TRAIT_EMOJI_A11Y, { index: number });

  const button = disabled ? (
    <EmojiButton active={false} aria-label={label}>
      {emoji}
    </EmojiButton>
  ) : (
    <EmojiPopout
      {...picker}
      targetRef={ref}
      position="bottom"
      guildId={guildId}
      pickerIntention={EmojiIntention.GUILD_PROFILE}
      onSelect={(selected) => onChange(toTraitEmoji(selected))}
    >
      {({ onClick, 'aria-controls': controls }, { isShown }) => (
        <EmojiButton ref={ref} active={isShown} aria-label={label} aria-controls={controls} onClick={onClick}>
          {emoji}
        </EmojiButton>
      )}
    </EmojiPopout>
  );

  return (
    <TextInput
      aria-label={intl.formatToPlainString(t.GUILD_PROFILE_SETTINGS_TRAIT_LABEL_A11Y, { index: number })}
      value={trait.label}
      maxLength={MAX_LENGTH}
      disabled={disabled}
      leading={{ button }}
      clearable={{ show: trait.label !== '' || hasEmoji }}
      onChange={(text) => onChange({ label: text })}
      onClear={() => onChange(EMPTY)}
    />
  );
};
