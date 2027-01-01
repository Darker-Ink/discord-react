import { MEGABYTE } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer } from 'discord-mana';
import { accountModals } from '@/features/account';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { client } from '@/shared/lib/client';

const MAX_SIZE = 10 * MEGABYTE;

/** What screen readers say when the avatar was one of the recent ones. */
const describeAvatar = (fileName: string) => {
  return intl.formatToPlainString(t.RECENT_AVATARS_DESCRIPTION_ADDED_AT, {
    name: fileName.replace(/\.[^/.]+$/, ''),

    dateTime: intl.data.formatDate(new Date(), {
      year: 'numeric',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: 'numeric',
    }),
  });
};

export const changeAvatar = async ({ user, guildId, change }: ProfileForm) => {
  // Without them there's only no list of old avatars.
  const avatars = await client.account.getRecentAvatars().catch(() => []);

  void accountModals.selectImage.open({
    shape: 'avatar',
    maxSize: MAX_SIZE,
    recentAvatars: { userId: user.id, avatars },

    onSelect: (dataUri, fileName) => {
      change({ avatar: { dataUri, description: describeAvatar(fileName) } });

      if (!guildId) {
        AccessibilityAnnouncer.announce(intl.string(t.A11Y_ANNOUNCEMENT_AVATAR_UPDATED));
      }
    },
  });
};

export const removeAvatar = ({ guildId, change }: ProfileForm) => {
  change({ avatar: null });

  if (!guildId) {
    AccessibilityAnnouncer.announce(intl.string(t.USER_SETTINGS_AVATAR_REMOVED));
  }
};

export const changeBanner = ({ change }: ProfileForm) => {
  void accountModals.selectImage.open({
    shape: 'banner',
    maxSize: MAX_SIZE,
    hint: intl.string(t.USER_SETTINGS_PROFILE_THEMES_BANNER_MODAL_SPECS),
    onSelect: (dataUri) => change({ banner: { dataUri } }),
  });
};
