import {
  getLiveActivities,
  type APIProfileUser,
  type ModalRenderProps,
  type UserProfileModalTabSection,
} from 'discord-mana';
import { useRecentActivity } from '@/features/recent-activity';
import { useOpeningTab } from '@/features/user-profile/hooks/useOpeningTab';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { showProfileNotice } from '@/features/user-profile/lib/profileNotice';
import { ProfileModal } from '@/features/users/components/ProfileModal';
import { useWishlistTab } from '@/features/wishlist';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { OwnFullProfile } from './OwnFullProfile';
import { ProfileContexts } from './ProfileContexts';

interface FullProfileProps extends ModalRenderProps {
  user: APIProfileUser;

  /** Adds what the server has of them, like their roles. */
  guildId?: string | null;

  focusesNote?: boolean;

  /** The tab to start with. Otherwise it's the first one with something in it. */
  tab?: UserProfileModalTabSection;
}

const showError = () => showProfileNotice('somethingWentWrong');

/** The full profile with what the client knows of someone, which stays up to date while it's open. */
export const FullProfile = ({ user, guildId = null, focusesNote, tab, ...modalProps }: FullProfileProps) => {
  const data = useProfileData(user, guildId);
  const currentUser = useCurrentUser();
  const isOwn = user.id === currentUser?.id;
  const recentActivity = useRecentActivity(user, isOwn);
  const wishlist = useWishlistTab(user, showError);
  const hasLiveActivity = getLiveActivities(data.presence).length > 0;

  const openingTab = useOpeningTab({
    isOwn,
    isLoading: wishlist.isLoading || (recentActivity?.isLoading ?? false),
    hasActivity: hasLiveActivity || Boolean(recentActivity?.cards.length),
    hasWidgets: Boolean(data.profile?.widgets?.length),
    hasWishlist: wishlist.content !== undefined,
  });

  const Modal = isOwn ? OwnFullProfile : ProfileModal;

  return (
    <ProfileContexts guildId={guildId}>
      <Modal
        {...modalProps}
        {...data}
        user={user}
        guildId={guildId}
        currentUser={currentUser}
        startsWithNote={focusesNote}
        recentActivity={recentActivity}
        initialTabSection={tab ?? openingTab}
        tabContents={{ WISHLIST: wishlist.content }}
        newContentTabs={wishlist.isUnseen ? ['WISHLIST'] : []}
      />
    </ProfileContexts>
  );
};
