import {
  getLiveActivities,
  type APIProfileUser,
  type ModalRenderProps,
  type UserProfileModalTabSection,
} from 'discord-mana';
import { useRecentActivity } from '@/features/recent-activity';
import { useOpeningTab } from '@/features/user-profile/hooks/useOpeningTab';
import { useOtherProfile } from '@/features/user-profile/hooks/useOtherProfile';
import { useProfileData } from '@/features/user-profile/hooks/useProfileData';
import { openFullProfile } from '@/features/user-profile/lib/openFullProfile';
import { showProfileNotice } from '@/features/user-profile/lib/profileNotice';
import { ProfileModal } from '@/features/users/components/ProfileModal';
import { useWishlistTab } from '@/features/wishlist';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { BotDataAccess } from './BotDataAccess';
import { OwnFullProfile } from './OwnFullProfile';
import { ProfileContexts } from './ProfileContexts';

interface FullProfileProps extends ModalRenderProps {
  user: APIProfileUser;

  /** Adds what the server has of them, like their roles. */
  guildId?: string | null;

  /** The server it was opened in, when it's their main profile that is shown. */
  originGuildId?: string | null;

  focusesNote?: boolean;

  /** The tab to start with. Otherwise it's the first one with something in it. */
  tab?: UserProfileModalTabSection;
}

const showError = () => showProfileNotice('somethingWentWrong');

/** The full profile with what the client knows of someone, which stays up to date while it's open. */
export const FullProfile = ({
  user,
  guildId = null,
  originGuildId = guildId,
  focusesNote,
  tab,
  ...modalProps
}: FullProfileProps) => {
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

  const otherProfile = useOtherProfile({
    user,
    guildId,
    originGuildId,

    onOpen: async (id) => {
      await modalProps.onClose();
      openFullProfile(user, id, { originGuildId });
    },
  });

  const Modal = isOwn ? OwnFullProfile : ProfileModal;

  return (
    <ProfileContexts user={user} guildId={guildId}>
      <Modal
        {...modalProps}
        {...data}
        user={user}
        guildId={guildId}
        currentUser={currentUser}
        otherProfile={isOwn ? null : otherProfile}
        startsWithNote={focusesNote}
        recentActivity={recentActivity}
        initialTabSection={tab ?? openingTab}
        tabContents={{
          WISHLIST: wishlist.content,
          DATA_ACCESS: user.bot ? <BotDataAccess application={data.profile?.application} /> : undefined,
        }}
        newContentTabs={wishlist.isUnseen ? ['WISHLIST'] : []}
      />
    </ProfileContexts>
  );
};
