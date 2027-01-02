import { MAX_GROUP_ICON_SIZE } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { selectImage } from '@/features/account/lib/imageModals';
import { client } from '@/shared/lib/client';
import { showRateLimit } from './rateLimitAlert';

export const pickGroupIcon = (onSelect: (dataUri: string) => void) => {
  void selectImage.open({
    shape: 'avatar',
    title: intl.string(t.CHANGE_ICON),
    maxSize: MAX_GROUP_ICON_SIZE,
    hasRecentAvatars: false,
    onSelect,
  });
};

/** Asks for a picture and gives it to the group right away. */
export const changeGroupIcon = (channelId: string) => {
  pickGroupIcon((icon) => void client.privateChannels.edit(channelId, { icon }).catch(showRateLimit));
};
