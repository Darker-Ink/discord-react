import type { MessageActions } from 'discord-mana';
import { ProfilePopout } from '@/features/user-profile/components/ProfilePopout';
import { preloadProfile } from './preloadProfile';

/** What names and avatars open, for everything that reads `MessageActionsContext`. */
export const PROFILE_POPOUT = {
  renderUserPopout: (target) => <ProfilePopout {...target} />,
  preloadUserPopout: ({ user, guildId }) => preloadProfile(user, guildId),
} satisfies Pick<MessageActions, 'renderUserPopout' | 'preloadUserPopout'>;
