import { UserProfileModal, type APIProfileUser, type ModalRenderProps } from 'discord-mana';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { ProfileContexts } from './ProfileContexts';

interface FullProfileProps extends ModalRenderProps {
  user: APIProfileUser;
}

/** A profile that isn't about a server. */
export const FullProfile = ({ user, transitionState, onClose }: FullProfileProps) => {
  const data = useProfileData(user, null);
  const currentUser = useCurrentUser();

  return (
    <ProfileContexts guildId={null}>
      <UserProfileModal
        {...data}
        user={user}
        currentUser={currentUser}
        transitionState={transitionState}
        onClose={() => void onClose()}
        showNote={false}
      />
    </ProfileContexts>
  );
};
