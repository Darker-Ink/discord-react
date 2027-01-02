import { ChannelType, isFriend } from '@discord/core';
import type { LinkClick } from 'discord-mana';
import type { MouseEvent } from 'react';
import { messageModals } from '@/features/message-modals';
import { isTrustedLink, openLink } from '@/features/message-modals/lib/links';
import { client } from '@/shared/lib/client';
import { getChannel } from '@/shared/lib/guildData';
import { getOpenChannelId } from '@/shared/lib/routes';
import { isBlockedSite } from './blockedSites';
import { isRiskyDownload } from './isRiskyDownload';
import { findAppAction } from './openInApp';

/** In a DM with someone who isn't a friend, every link gets a warning. */
const isDirectMessageFromStranger = () => {
  const channel = getChannel(getOpenChannelId());
  const [userId = ''] = channel?.recipient_ids ?? [];

  return channel?.type === ChannelType.DM && !isFriend(client.stores.relationships.getState(), userId);
};

/** Links that get a warning even on websites that the user trusts. */
const findDanger = (link: string) => {
  if (isBlockedSite(link)) {
    return messageModals.dangerousLink;
  }

  return isRiskyDownload(link) ? messageModals.dangerousDownload : null;
};

/** For buttons. Asks before it opens a website that the user doesn't trust yet. */
export const openAnyLink = (link: string) => {
  const open = findAppAction(link);

  if (open) {
    open();
  } else {
    void (findDanger(link) ?? messageModals.leaveDiscord).open({ url: link });
  }
};

/** Links to something in Discord open here. The browser follows the others, once the user knows where they go. */
export const followLink = (event: MouseEvent, { href, trusted, shouldConfirm }: LinkClick) => {
  const open = findAppAction(href);

  if (open) {
    event.preventDefault();
    open();

    return;
  }

  const danger = findDanger(href);

  if (danger) {
    event.preventDefault();
    void danger.open({ url: href });

    return;
  }

  const isTrusted = (trusted && !isDirectMessageFromStranger()) || isTrustedLink(href);

  if (isTrusted && !shouldConfirm) {
    return;
  }

  event.preventDefault();

  if (isTrusted) {
    openLink(href);
  } else {
    void messageModals.leaveDiscord.open({ url: href });
  }
};
