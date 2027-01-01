import { t } from '@discord/i18n';
import { ChatShieldIcon } from 'discord-mana';
import { page } from '@/features/settings/lib/nodes/define';
import { connectedGamesCategory } from './lib/connectedGames';
import { contentFiltersCategory } from './lib/contentFilters';
import { directMessagesCategory } from './lib/directMessages';
import { friendRequestsCategory } from './lib/friendRequests';
import { restrictedPeopleCategory } from './lib/restrictedPeople';
import { spamFiltersCategory } from './lib/spamFilters';

export const messagingPermissionsPage = page({
  key: 'messaging_permissions_panel',
  title: t.MESSAGING_PERMISSIONS,
  icon: ChatShieldIcon,
  items: [
    contentFiltersCategory,
    spamFiltersCategory,
    directMessagesCategory,
    friendRequestsCategory,
    connectedGamesCategory,
    restrictedPeopleCategory,
  ],
});
