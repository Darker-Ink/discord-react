import {
  Button,
  getUserDisplayName,
  H,
  HeadingLevel,
  HiddenVisually,
  useUserProfileI18n,
  type APIProfileUser,
} from 'discord-mana';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { openFullProfile } from '@/features/user-profile/lib/openFullProfile';
import { useUser } from '@/shared/hooks/useEntities';
import { ProfileContexts } from './ProfileContexts';
import styles from './ProfilePanel.module.css';
import { ProfilePanelContent } from './ProfilePanelContent';

const OpenProfilePanel = ({ user }: { user: APIProfileUser }) => {
  const data = useProfileData(user, null);
  const i18n = useUserProfileI18n();
  const openProfile = () => openFullProfile(user);

  return (
    <aside className={styles.panel} aria-labelledby="profile-panel-heading">
      <HiddenVisually>
        <H id="profile-panel-heading">{i18n.PROFILE_LABEL(getUserDisplayName(user))}</H>
      </HiddenVisually>

      <HeadingLevel>
        <ProfilePanelContent
          user={user}
          dataProps={data}
          onOpenProfile={openProfile}
          footer={
            !user.system && (
              <Button variant="secondary" size="md" fullWidth text={i18n.VIEW_FULL_PROFILE} onClick={openProfile} />
            )
          }
        />
      </HeadingLevel>
    </aside>
  );
};

/** Someone's profile, next to the DM with them. */
export const ProfilePanel = ({ userId }: { userId: string }) => {
  const user = useUser(userId);

  return (
    user && (
      <ProfileContexts user={user} guildId={null}>
        <OpenProfilePanel key={userId} user={user} />
      </ProfileContexts>
    )
  );
};
