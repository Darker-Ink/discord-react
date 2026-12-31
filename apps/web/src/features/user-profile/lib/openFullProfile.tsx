import { openModal, type APIProfileUser } from 'discord-mana';
import { FullProfile } from '@/features/user-profile/components/FullProfile';

interface FullProfileOptions {
  /** Starts editing the note right away. */
  focusesNote?: boolean;
}

/** With a server's id it has what that server knows of them too. */
export const openFullProfile = (user: APIProfileUser, guildId?: string | null, options?: FullProfileOptions) => {
  openModal((props) => <FullProfile {...props} {...options} user={user} guildId={guildId} />, {
    stackNextByDefault: true,
  });
};
