import { UserPopout, type UserPopoutTarget } from 'discord-mana';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { ProfileContexts } from './ProfileContexts';

/** Opens from someone's name or avatar. */
export const ProfilePopout = ({ user, guildId, channelId, closePopout }: UserPopoutTarget) => {
  const data = useProfileData(user, guildId);
  const currentUser = useCurrentUser();

  return (
    <ProfileContexts guildId={guildId}>
      <UserPopout
        {...data}
        user={user}
        currentUser={currentUser}
        guildId={guildId}
        channelId={channelId}
        closePopout={closePopout}
        showNote={false}
      />
    </ProfileContexts>
  );
};
