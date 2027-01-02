import { isModalOpen, openModal, type APIProfileUser, type UserProfileModalTabSection } from 'discord-mana';
import { setBadgeEditorOpen } from '@/features/badges';
import { FullProfile } from '@/features/user-profile/components/FullProfile';
import { getFullProfileKey } from './fullProfileKey';

interface FullProfileOptions {
  /** Starts editing the note right away. */
  focusesNote?: boolean;

  /** Scrolls to their connected accounts. */
  showsConnections?: boolean;

  /** The server it's opened in, when it shows their main profile. */
  originGuildId?: string | null;

  /** The tab to start with. */
  tab?: UserProfileModalTabSection;
}

export const isFullProfileOpen = (userId: string) => isModalOpen(getFullProfileKey(userId));

/** With a server's id it has what that server knows of them too. */
export const openFullProfile = (user: APIProfileUser, guildId?: string | null, options?: FullProfileOptions) => {
  openModal((props) => <FullProfile {...props} {...options} user={user} guildId={guildId} />, {
    modalKey: getFullProfileKey(user.id),
    stackNextByDefault: true,
    onCloseCallback: () => setBadgeEditorOpen(false),
  });
};
