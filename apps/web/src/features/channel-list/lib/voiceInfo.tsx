import { GuildFeature, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Badge } from 'discord-mana';
import { ElapsedTime } from '@/features/channel-list/components/ElapsedTime';
import { UserLimit } from '@/features/channel-list/components/UserLimit';
import { MentionBadge } from '@/shared/components/MentionBadge';
import type { ChannelItem } from './listItems';
import { getUserLimit } from './userLimit';

interface VoiceInfoOptions extends Pick<
  ChannelItem,
  'channel' | 'states' | 'mentionCount' | 'isLowImportance' | 'isInClosedCategory'
> {
  guild: Guild;
  isSelected: boolean;
  isLocked: boolean;
  startedAt: number | null;
}

/** What's at the end of a voice channel's row. There's only space for the most important thing. */
export const renderVoiceInfo = ({
  channel,
  guild,
  states,
  mentionCount,
  isLowImportance,
  isInClosedCategory,
  isSelected,
  isLocked,
  startedAt,
}: VoiceInfoOptions) => {
  if (mentionCount > 0) {
    return <MentionBadge count={mentionCount} isLowImportance={isLowImportance} aria-hidden />;
  }

  // The time takes the place of a limit that's only there because of a video.
  const userLimit = getUserLimit(channel, guild, startedAt === null ? states : []);

  if (userLimit && !isSelected && !isLocked) {
    return <UserLimit count={states.length} {...userLimit} />;
  }

  // In an open category it's next to whoever is live.
  if (
    isInClosedCategory &&
    guild.features.includes(GuildFeature.Community) &&
    states.some((state) => state.self_stream)
  ) {
    return <Badge type={{ text: intl.string(t.LIVE) }} variant="notification" />;
  }

  return startedAt === null ? null : <ElapsedTime startedAt={startedAt} />;
};
