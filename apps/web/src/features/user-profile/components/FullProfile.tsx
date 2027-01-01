import type { APIProfileUser, ModalRenderProps } from 'discord-mana';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { ProfileModal } from '@/features/users/components/ProfileModal';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { OwnFullProfile } from './OwnFullProfile';
import { ProfileContexts } from './ProfileContexts';

interface FullProfileProps extends ModalRenderProps {
  user: APIProfileUser;

  /** Adds what the server has of them, like their roles. */
  guildId?: string | null;

  focusesNote?: boolean;
}

/** The full profile with what the client knows of someone, which stays up to date while it's open. */
export const FullProfile = ({ user, guildId = null, focusesNote, ...modalProps }: FullProfileProps) => {
  const data = useProfileData(user, guildId);
  const currentUser = useCurrentUser();
  const Modal = user.id === currentUser?.id ? OwnFullProfile : ProfileModal;

  return (
    <ProfileContexts guildId={guildId}>
      <Modal
        {...modalProps}
        {...data}
        user={user}
        guildId={guildId}
        currentUser={currentUser}
        startsWithNote={focusesNote}
      />
    </ProfileContexts>
  );
};
