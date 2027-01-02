import { AgeGatedFeature, isBlockedByAge, isKnownTeen, type Message } from '@discord/core';
import { messageModals, type MediaAccess } from '@/features/message-modals';
import { openAgeCheck, openSettings } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { getHiddenMedia } from './getHiddenMedia';

const getAccess = (): MediaAccess => {
  const { user } = client.stores.currentUser.getState();

  if (isBlockedByAge(client.stores.account.getState(), user, AgeGatedFeature.SensitiveContentSettings)) {
    return isKnownTeen(user) ? 'teenByAgeCheck' : 'ageCheck';
  }

  return user?.nsfw_allowed ? 'adult' : 'teen';
};

export const openWhyMediaIsHidden = (message: Message) => {
  const attachments = getHiddenMedia(message);

  void messageModals.whyMediaIsHidden.open({
    access: getAccess(),
    onOpenSettings: () => openSettings('content_filters_setting'),
    onAgeCheck: openAgeCheck,

    onMarkAsNotSensitive:
      attachments.length > 0 ? () => void messageModals.markAsNotSensitive.open({ message, attachments }) : undefined,
  });
};
