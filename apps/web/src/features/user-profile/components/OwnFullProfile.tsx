import { previewProfileBadges } from '@discord/core';
import type { APIUserProfile } from 'discord-mana';
import { useMemo } from 'react';
import { useCloseGuard } from '@/features/modals';
import { useProfileChanges } from '@/features/user-profile/hooks/useProfileChanges';
import { getFullProfileKey } from '@/features/user-profile/lib/fullProfileKey';
import { ProfileModal, type ProfileModalProps } from '@/features/users/components/ProfileModal';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useEmphasis } from '@/shared/hooks/useEmphasis';
import { ProfileNotice } from './ProfileNotice';
import { ProfileSaveBar } from './ProfileSaveBar';

/** The user's own profile. They change their badges and widgets right on it. */
export const OwnFullProfile = ({ profile, onClose, ...props }: ProfileModalProps) => {
  const userId = props.user.id;
  const changes = useProfileChanges();
  const [isEmphasized, emphasize] = useEmphasis();

  const draft = useClientStore('badges', (state) => state.draft);
  const ownBadges = useClientStore('badges', ({ badges }) => badges[userId]?.value);

  const shownProfile = useMemo((): APIUserProfile | null | undefined => {
    return draft && profile
      ? { ...profile, badges: previewProfileBadges(profile.badges ?? [], ownBadges ?? [], draft) }
      : profile;
  }, [draft, profile, ownBadges]);

  const close = async () => {
    if (changes.hasChanges) {
      emphasize();
    } else {
      await onClose();
    }
  };

  useCloseGuard(getFullProfileKey(userId), () => void close());

  return (
    <ProfileModal
      {...props}
      profile={shownProfile}
      onClose={close}
      toolbar={<ProfileSaveBar changes={changes} isEmphasized={isEmphasized} />}
      notice={<ProfileNotice />}
    />
  );
};
