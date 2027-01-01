import { useFullProfile, type FullProfileProps } from '@/features/user-profile/hooks/useFullProfile';
import { useOtherProfile } from '@/features/user-profile/hooks/useOtherProfile';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { openFullProfile } from '@/features/user-profile/lib/openFullProfile';
import { ProfileModal } from '@/features/users/components/ProfileModal';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { OwnFullProfile } from './OwnFullProfile';
import { ProfileContexts } from './ProfileContexts';

const OtherFullProfile = (props: FullProfileProps) => {
  const { user, guildId = null, originGuildId = guildId, onClose } = props;
  const modalProps = useFullProfile(props, useProfileData(user, guildId));

  const otherProfile = useOtherProfile({
    user,
    guildId,
    originGuildId,

    onOpen: async (id) => {
      await onClose();
      openFullProfile(user, id, { originGuildId });
    },
  });

  return (
    <ProfileContexts user={user} guildId={guildId}>
      <ProfileModal
        {...modalProps}
        guildId={guildId}
        otherProfile={otherProfile}
        onRetry={() => void client.users.loadProfile(user.id, guildId)}
      />
    </ProfileContexts>
  );
};

/** The full profile with what the client knows of someone, which stays up to date while it's open. */
export const FullProfile = (props: FullProfileProps) => {
  const currentUser = useCurrentUser();

  return props.user.id === currentUser?.id ? (
    <OwnFullProfile {...props} currentUser={currentUser} />
  ) : (
    <OtherFullProfile {...props} />
  );
};
