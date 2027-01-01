import { useProfileAssets } from './resolvers';
import type { UserProfileData } from './useUserProfileData';
import styles from './ProfileBackdrop.module.css';

const BANNER_SIZE = 1024;

/** The banner again, faint and blurred behind the top of the full profile. */
export const ProfileBackdrop = ({ data: { user, displayProfile } }: { data: UserProfileData }) => {
  const assets = useProfileAssets();
  const banner = displayProfile?.banner;
  const url =
    banner &&
    assets.bannerURL({
      userId: user.id,
      guildId: displayProfile.isUsingGuildMemberBanner ? displayProfile.guildId : undefined,
      banner,
      canAnimate: false,
      size: BANNER_SIZE,
    });
  return url ? <div className={styles.backdrop} style={{ backgroundImage: `url(${url})` }} /> : null;
};

ProfileBackdrop.displayName = 'UserProfileBackdrop';
