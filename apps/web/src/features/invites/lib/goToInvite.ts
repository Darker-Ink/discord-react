import { isVocal, Permissions, type Invite } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { hasServerGuide } from '@/features/server-guide/lib/guideAccess';
import { openServerGuide } from '@/features/server-guide/lib/guidePage';
import { canInGuild, getChannel, getGuild } from '@/shared/lib/guildData';
import { getChannelPath } from '@/shared/lib/routes';

/** Goes to what the invite is for, or to the server when the user can't see that. */
export const goToInvite = (invite: Invite) => {
  const { guild, channel, target_channel_id: targetId, target_message_id: messageId } = invite;
  const known = getGuild(guild?.id);

  const canView = (channelId: string | null | undefined) => {
    const found = getChannel(channelId);

    return found !== undefined && (!known || canInGuild(known, Permissions.ViewChannel, found));
  };

  if (targetId && canView(targetId)) {
    navigate(getChannelPath(guild?.id, targetId, messageId ?? undefined));
  } else if (known && !invite.target_type && !(channel && isVocal(channel)) && hasServerGuide(known)) {
    openServerGuide(known.id);
  } else {
    navigate(getChannelPath(guild?.id, canView(channel?.id) ? channel?.id : undefined));
  }
};
