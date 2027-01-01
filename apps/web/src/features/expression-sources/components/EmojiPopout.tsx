import { intl, t } from '@discord/i18n';
import { Emoji, type EmojiPopoutTarget } from 'discord-mana';
import { useFittingPopout } from '@/features/expression-sources/hooks/useFittingPopout';
import { useEmojiDetails } from '@/features/expression-sources/hooks/useEmojiDetails';
import { GuildSection } from './GuildSection';
import { JoinButton } from './JoinButton';
import { MoreExpressions } from './MoreExpressions';
import { OtherEmojis } from './OtherEmojis';
import { SourceFrame, SourceLoader } from './SourceFrame';
import { SourceHeader } from './SourceHeader';

/** Discord's joke about the word. It's only in English. */
const PIZZA = ':pizza:';

const StandardEmojiPopout = ({ name, surrogate }: EmojiPopoutTarget) => {
  const isPizza = name === PIZZA && intl.currentLocale.startsWith('en-');

  const label = isPizza
    ? intl.formatToPlainString(t.POLLS_MARKETING_EASTER_EGG_PIZZA_EMOJI_DESCRIPTION, { emojiName: name })
    : name;

  return (
    <SourceFrame name={name}>
      <SourceHeader
        image={<Emoji emojiName={name} surrogate={surrogate} size="jumbo" />}
        name={label}
        description={intl.string(t.EMOJI_POPOUT_STANDARD_EMOJI_DESCRIPTION)}
      />
    </SourceFrame>
  );
};

interface CustomEmojiPopoutProps extends EmojiPopoutTarget {
  emojiId: string;
}

const CustomEmojiPopout = ({ emojiId, name, isAnimated, closePopout, updatePosition }: CustomEmojiPopoutProps) => {
  const { isLoading, guild, isJoined, description, canJoin, hasOthers } = useEmojiDetails(emojiId);

  useFittingPopout(updatePosition, isLoading);

  if (isLoading) {
    return <SourceLoader />;
  }

  return (
    <SourceFrame name={name}>
      <SourceHeader
        image={<Emoji emojiId={emojiId} emojiName={name} animated={isAnimated} size="jumbo" />}
        name={name}
        description={description}
        button={canJoin && guild && <JoinButton guildId={guild.id} onClose={closePopout} />}
      />

      {guild && (
        <GuildSection kind="emoji" guild={guild} isJoined={isJoined} hasJoinButton={canJoin} onClose={closePopout}>
          {hasOthers && (
            <MoreExpressions label={intl.string(t.EMOJI_POPOUT_SHOW_MORE_EMOJIS)} onResize={updatePosition}>
              <OtherEmojis emojis={guild.emojis ?? []} emojiId={emojiId} />
            </MoreExpressions>
          )}
        </GuildSection>
      )}
    </SourceFrame>
  );
};

/** What a click on an emoji in a message shows. */
export const EmojiPopout = (target: EmojiPopoutTarget) => {
  return target.emojiId ? (
    <CustomEmojiPopout {...target} emojiId={target.emojiId} />
  ) : (
    <StandardEmojiPopout {...target} />
  );
};
