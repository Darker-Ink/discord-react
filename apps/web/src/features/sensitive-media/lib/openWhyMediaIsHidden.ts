import type { Message } from '@discord/core';
import { messageModals } from '@/features/message-modals';
import { openSettings } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { getHiddenMedia } from './getHiddenMedia';

export const openWhyMediaIsHidden = (message: Message) => {
  const attachments = getHiddenMedia(message);

  void messageModals.whyMediaIsHidden.open({
    isTeen: client.stores.currentUser.getState().user?.nsfw_allowed !== true,
    onOpenSettings: () => openSettings('content_filters_setting'),

    onMarkAsNotSensitive:
      attachments.length > 0 ? () => void messageModals.markAsNotSensitive.open({ message, attachments }) : undefined,
  });
};
