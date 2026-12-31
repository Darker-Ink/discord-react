import { UserProfileModal, type APIProfileUser, type ModalRenderProps } from 'discord-mana';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { ProfileContexts } from './ProfileContexts';

interface FullProfileProps extends ModalRenderProps {
  user: APIProfileUser;

  /** Adds what the server has of them, like their roles. */
  guildId?: string | null;
}

export const FullProfile = ({ user, guildId = null, transitionState, onClose }: FullProfileProps) => {
  const data = useProfileData(user, guildId);
  const currentUser = useCurrentUser();

  return (
    <ProfileContexts guildId={guildId}>
      <UserProfileModal
        {...data}
        user={user}
        guildId={guildId}
        currentUser={currentUser}
        transitionState={transitionState}
        onClose={() => void onClose()}
        showNote={false}
      />
    </ProfileContexts>
  );
};
