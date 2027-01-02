import {
  getLiveActivities,
  type APIProfileUser,
  type ModalRenderProps,
  type UserProfileModalTabSection,
} from 'discord-mana';
import { createElement } from 'react';
import { useRecentActivity } from '@/features/recent-activity';
import { BotDataAccess } from '@/features/user-profile/components/BotDataAccess';
import { showProfileNotice } from '@/features/user-profile/lib/profileNotice';
import type { ProfileModalProps } from '@/features/users/components/ProfileModal';
import { useWishlistTab } from '@/features/wishlist';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useOpeningTab } from './useOpeningTab';
import type { useProfileData } from './useProfileData';

export interface FullProfileProps extends ModalRenderProps {
  user: APIProfileUser;

  /** Adds what the server has of them, like their roles. */
  guildId?: string | null;

  /** The server it was opened in, when it's their main profile that is shown. */
  originGuildId?: string | null;

  focusesNote?: boolean;
  showsConnections?: boolean;

  /** The tab to start with. Otherwise it's the first one with something in it. */
  tab?: UserProfileModalTabSection;
}

const showError = () => showProfileNotice('somethingWentWrong');

/** What the full profile of anyone has, in its tabs too. */
export const useFullProfile = (
  { user, focusesNote, showsConnections, tab, guildId: _guildId, originGuildId: _originGuildId, ...modalProps }: FullProfileProps,
  data: ReturnType<typeof useProfileData>,
): ProfileModalProps => {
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

  return {
    ...modalProps,
    ...data,
    user,
    currentUser,
    startsWithNote: focusesNote,
    startsWithConnections: showsConnections,
    recentActivity,
    initialTabSection: tab ?? openingTab,

    tabContents: {
      WISHLIST: wishlist.content,

      DATA_ACCESS: user.bot ? createElement(BotDataAccess, { application: data.profile?.application }) : undefined,
    },

    newContentTabs: wishlist.isUnseen ? ['WISHLIST'] : [],
  };
};
