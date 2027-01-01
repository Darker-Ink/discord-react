import { intl, t } from '@discord/i18n';
import {
  AddCustomStatusBubble,
  getCustomStatus,
  getUserDisplayName,
  UserProfileCustomStatus,
  type APIProfileUser,
} from 'discord-mana';
import { openCustomStatus } from '@/features/users';
import { usePresence } from '@/shared/hooks/usePresence';

/** The custom status next to the avatar, or a way to set one. */
export const PreviewStatus = ({ user }: { user: APIProfileUser }) => {
  const status = getCustomStatus(usePresence(user.id) as Parameters<typeof getCustomStatus>[0]);

  return status?.state || status?.emoji ? (
    <UserProfileCustomStatus
      user={user}
      displayName={getUserDisplayName(user)}
      emoji={status.emoji}
      state={status.state}
      isCurrentUser
      themeType="POPOUT"
    />
  ) : (
    <AddCustomStatusBubble
      isPlain
      prompt={intl.string(t.USER_SETTINGS_ADD_STATUS)}
      label={intl.string(t.CUSTOM_STATUS_ADD_CUSTOM_STATUS_A11Y_LABEL)}
      onClick={() => openCustomStatus()}
    />
  );
};
