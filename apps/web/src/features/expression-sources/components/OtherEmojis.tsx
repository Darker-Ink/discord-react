import { intl, t } from '@discord/i18n';
import type { APIEmoji } from 'discord-api-types/v10';
import { Emoji, Tooltip } from 'discord-mana';
import { getOthers } from '@/features/expression-sources/lib/getOthers';

interface OtherEmojisProps {
  emojis: APIEmoji[];

  /** The one that's shown above them. */
  emojiId: string;
}

const getLabel = ({ name, require_colons: hasColons }: APIEmoji) => {
  const trimmed = name?.trim();

  if (!trimmed) {
    return intl.string(t.CUSTOM_EMOJI);
  }

  return hasColons ? `:${trimmed}:` : trimmed;
};

export const OtherEmojis = ({ emojis, emojiId }: OtherEmojisProps) => {
  return getOthers(emojis, emojiId).map((emoji) => {
    const label = getLabel(emoji);

    return (
      <Tooltip key={emoji.id} text={label} delay={300} position="top" ariaHidden>
        <Emoji emojiId={emoji.id} alt={label} animated={emoji.animated} />
      </Tooltip>
    );
  });
};
