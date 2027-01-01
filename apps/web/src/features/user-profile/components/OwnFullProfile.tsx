import { ME, previewProfileBadges, type User } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AccessibilityAnnouncer, type APIProfileUser, type APIUserProfile } from 'discord-mana';
import { useMemo, useRef } from 'react';
import { useCloseGuard } from '@/features/modals';
import { useEditing } from '@/features/profile-editor';
import { useProfileForm, type ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { getShownProfile } from '@/features/profile-form/lib/shownProfile';
import { OwnBoard } from '@/features/profile-widgets';
import { useFullProfile, type FullProfileProps } from '@/features/user-profile/hooks/useFullProfile';
import { useProfileChanges, useWidgetChanges } from '@/features/user-profile/hooks/useProfileChanges';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { useProfilePlace } from '@/features/user-profile/hooks/useProfilePlace';
import { getFullProfileKey } from '@/features/user-profile/lib/fullProfileKey';
import { ProfileModal } from '@/features/users/components/ProfileModal';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useEmphasis } from '@/shared/hooks/useEmphasis';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { useShake } from '@/shared/hooks/useShake';
import { ProfileContexts } from './ProfileContexts';
import { ProfileNotice } from './ProfileNotice';
import { ProfileSaveBar } from './ProfileSaveBar';

const EMPHASIS_DURATION = 2500;

/** The user's profile as it would be after saving. */
const useEditedProfile = (form: ProfileForm) => {
  const draft = useClientStore('badges', (state) => state.draft);
  const ownBadges = useClientStore('badges', ({ badges }) => badges[form.user.id]?.value);

  return useMemo((): APIUserProfile => {
    const { profile } = getShownProfile(form);

    return draft ? { ...profile, badges: previewProfileBadges(profile.badges ?? [], ownBadges ?? [], draft) } : profile;
  }, [form, draft, ownBadges]);
};

/** The user's own profile. They change everything right on it, for everyone or for one server. */
export const OwnFullProfile = ({ currentUser, ...props }: FullProfileProps & { currentUser: User }) => {
  const { guildId: initialGuildId = null, originGuildId = initialGuildId, onClose } = props;
  const user = currentUser as APIProfileUser;
  const contentRef = useRef<HTMLDivElement>(null);
  const place = useProfilePlace(user.id, initialGuildId);
  const { guildId } = place;
  const form = useProfileForm(currentUser, guildId);
  const changes = useProfileChanges(guildId);
  const widgets = useWidgetChanges();
  const hasNitro = useNitroFeature('profileCustomization');
  const [isEmphasized, emphasize] = useEmphasis(EMPHASIS_DURATION);
  const shake = useShake(contentRef);
  const data = useProfileData(user, guildId, useEditedProfile(form));
  const modalProps = useFullProfile({ ...props, user }, data);

  const hasFailed = useClientStore('profiles', ({ profiles }) => {
    return Boolean(profiles[user.id]?.[guildId ?? ME]?.errorStatus);
  });

  /** Returns whether there's something to save first. */
  const stopForChanges = (hasChanges: boolean) => {
    if (hasChanges) {
      shake();
      emphasize();

      AccessibilityAnnouncer.announce(
        `${intl.string(t.SETTINGS_NOTICE_MESSAGE)} ${intl.string(t.WIDGETS_PENDING_CHANGES_ALERT_ON_CLOSE_ATTEMPT)}`,
      );
    }

    return hasChanges;
  };

  const close = async () => {
    if (!stopForChanges(changes.hasChanges)) {
      await onClose();
    }
  };

  const editing = useEditing({
    form,
    selectedId: place.selectedId,
    originGuildId,
    isLoading: place.isLoading,
    hasFailed,
    onSelect: (id) => stopForChanges(changes.hasChanges) || place.select(id),
  });

  useCloseGuard(getFullProfileKey(user.id), () => void close());

  return (
    <ProfileContexts user={user} guildId={guildId}>
      <ProfileModal
        {...modalProps}
        guildId={guildId}
        otherProfile={null}
        editing={editing}
        isSwitching={place.isLoading}
        forceShowPremium={hasNitro}
        contentRef={contentRef}
        onRetry={place.retry}
        onClose={close}
        canLeaveTab={(section) => !stopForChanges(section === 'WIDGETS' && widgets.hasChanges)}
        tabContents={{
          ...modalProps.tabContents,
          WIDGETS: <OwnBoard user={user} hasFailed={hasFailed && !data.profile} hasSaveBar={changes.hasChanges} />,
        }}
        toolbar={<ProfileSaveBar changes={changes} isEmphasized={isEmphasized} />}
        notice={<ProfileNotice />}
      />
    </ProfileContexts>
  );
};
