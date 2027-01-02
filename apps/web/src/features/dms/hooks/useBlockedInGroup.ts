import { ChannelType, isBlocked, isBlockedOrIgnored } from '@discord/core';
import { useEffect, useRef } from 'react';
import { closeConversation } from '@/features/dms/lib/closeConversation';
import { dmModals } from '@/features/dms/modals';
import { client } from '@/shared/lib/client';

/** Remembers that the user knows, also when they close the question. */
const accept = (channelId: string) => {
  const channel = client.stores.channels.getState().channels[channelId];

  if (channel && !channel.blocked_user_warning_dismissed) {
    client.privateChannels.dismissBlockedUserWarning(channelId).catch(() => undefined);
  }
};

const leave = (channelId: string) => {
  accept(channelId);
  closeConversation(channelId, { isSilent: true }).catch(() => undefined);
};

/** Warns about people the user blocked or ignored when they open a group, until they say that it's fine. */
export const useBlockedInGroup = (channelId: string) => {
  const warnedId = useRef<string>(undefined);

  useEffect(() => {
    const channel = client.stores.channels.getState().channels[channelId];

    if (
      channel?.type !== ChannelType.GroupDM ||
      channel.blocked_user_warning_dismissed ||
      warnedId.current === channelId
    ) {
      return;
    }

    const relationships = client.stores.relationships.getState();
    const unwantedIds = channel.recipient_ids?.filter((id) => isBlockedOrIgnored(relationships, id)) ?? [];

    warnedId.current = channelId;

    if (unwantedIds.length > 0) {
      void dmModals.blockedInGroup.open(
        {
          blockedIds: unwantedIds.filter((id) => isBlocked(relationships, id)),
          ignoredIds: unwantedIds.filter((id) => !isBlocked(relationships, id)),
          onLeave: () => leave(channelId),
        },
        { onCloseCallback: () => accept(channelId) },
      );
    }
  }, [channelId]);
};
