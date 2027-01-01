import { Permissions, type ResourceChannel } from '@discord/core';
import { getForumPostFirstMedia, type APIMessage } from 'discord-mana';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { getGuideIconURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';

/** What a resource looks like in a list. Without a picture of its own, it has the one of its first message. */
export const useResource = ({ channel_id: channelId, icon, description }: ResourceChannel) => {
  const canView = usePermissions(channelId).can(Permissions.ViewChannel);
  const message = useClientStore('messagePreviews', ({ first }) => first[channelId]);

  useEffect(() => {
    if (canView) {
      void client.messages.loadFirst(channelId);
    }
  }, [channelId, canView]);

  return {
    iconURL: icon ? getGuideIconURL('resource-channels', channelId, icon) : null,
    media: getForumPostFirstMedia(message as APIMessage | undefined),
    description: description || message?.content || message?.embeds.find((embed) => embed.description)?.description,
  };
};
