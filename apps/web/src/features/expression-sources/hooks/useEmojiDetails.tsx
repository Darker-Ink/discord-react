import { intl, t } from '@discord/i18n';
import { describeGuildExpression } from '@/features/expression-sources/lib/describeGuildExpression';
import { isDiscoverable } from '@/features/expression-sources/lib/isDiscoverable';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { helpArticle } from '@/shared/lib/helpArticle';
import { useEmojiSource } from './useEmojiSource';

const EMOJI_PACKS_ARTICLE = '43925773089175';

/** Where a custom emoji is from, and what that means for the user. */
export const useEmojiDetails = (emojiId: string) => {
  const { isLoading, source, guild, isJoined } = useEmojiSource(emojiId);
  const hasNitro = useNitroFeature('customEmojis');
  const { guildId } = useCurrentRoute();
  const isPublic = isDiscoverable(guild);

  const describe = () => {
    if (source?.type === 'PACK') {
      return intl.format(t.DEFAULT_EMOJIS_PACK_EMOJI_POPOUT_DESCRIPTION, {
        helpdeskArticle: helpArticle(EMOJI_PACKS_ARTICLE),
      });
    }

    if (source?.type === 'APPLICATION' && source.application) {
      return intl.formatToPlainString(t.EMOJI_POPOUT_APPLICATION_DESCRIPTION, { appName: source.application.name });
    }

    return describeGuildExpression('emoji', {
      hasNitro,
      isJoined,
      isCurrent: guildId !== null && guildId === guild?.id,
      isDiscoverable: isPublic,
    });
  };

  return {
    isLoading,
    guild,
    isJoined,
    isPublic,
    description: describe(),

    /** The emoji can be used after joining. */
    canJoin: hasNitro && !isJoined && isPublic,

    /** There are others to show. */
    hasOthers: !isJoined && isPublic && (guild?.emojis?.length ?? 0) > 1,
  };
};
