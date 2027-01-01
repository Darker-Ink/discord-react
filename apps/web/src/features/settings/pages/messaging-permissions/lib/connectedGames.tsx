import { InGameDms } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { StackedIcons } from '@/features/settings/components/common/StackedIcons';
import { loadAuthorizedApps } from '@/features/settings/lib/authorizedApps';
import { category, custom, link, radio, related, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { GameIcon } from '@/features/settings/pages/messaging-permissions/components/GameIcon';
import { NoConnectedGames } from '@/features/settings/pages/messaging-permissions/components/NoConnectedGames';
import { useSocialGames } from '@/features/settings/pages/messaging-permissions/hooks/useSocialGames';

const useHasGames = () => useSocialGames().games.length > 0;

const gameFriendMessages = toggle({
  key: 'allow_game_friend_dms_setting',
  title: t.GAME_FRIEND_DM_SETTING_TITLE,
  description: t.GAME_FRIEND_DM_SETTING_SUBTITLE,
  getSearchTerms: () => [intl.string(t.GAME_FRIEND)],
  useIsShown: useHasGames,
  ...accountSetting('allowGameFriendDms'),
});

const messagesInGames = radio({
  key: 'in_game_dms_setting',
  title: t.IN_GAME_DM_SETTING_TITLE,
  description: t.IN_GAME_DMS_SETTING_SUBTITLE,
  useIsShown: useHasGames,
  ...accountSetting('inGameDms'),

  useOptions: () => [
    { name: intl.string(t.IN_GAME_DM_SETTING_ALL), value: InGameDms.SLAYER_SDK_RECEIVE_IN_GAME_DMS_ALL },
    {
      name: intl.string(t.IN_GAME_DM_SETTING_USERS_WITH_GAME),
      value: InGameDms.SLAYER_SDK_RECEIVE_IN_GAME_DMS_USERS_WITH_GAME,
    },
    { name: intl.string(t.IN_GAME_DMS_SETTING_NONE), value: InGameDms.SLAYER_SDK_RECEIVE_IN_GAME_DMS_NONE },
  ],
});

const noGames = custom({
  key: 'connected_games_unavailable',
  getSearchTerms: () => [intl.string(t.NO_GAMES_CONNECTED)],
  useIsShown: () => !useHasGames(),
  Component: NoConnectedGames,
});

const authorizedAppsLink = link({
  key: 'connected_games_authorized_apps_navigator',
  to: 'authorized_apps_category',
  title: t.AUTHORIZED_APPS,
  description: t.CONNECTED_GAMES_AUTHORIZED_APPS_NAVIGATOR_SUBTITLE,
});

const renderNames = (names: ReactNode, key: string) => (
  <Text key={key} tag="span" variant="body-sm/normal" color="text-default">
    {names}
  </Text>
);

const useDescription = () => {
  const [first, second, ...others] = useSocialGames().games;

  if (!first) {
    return intl.string(t.CONNECTED_GAMES_SUBTITLE_ZERO);
  }

  if (!second) {
    return intl.format(t.CONNECTED_GAMES_SUBTITLE_ONE, { gameName: first.name, gameListHook: renderNames });
  }

  const names = { game1: first.name, game2: second.name, gameListHook: renderNames };

  return others.length === 0
    ? intl.format(t.CONNECTED_GAMES_SUBTITLE_TWO, names)
    : intl.format(t.CONNECTED_GAMES_SUBTITLE_MANY, { ...names, remaining: others.length });
};

export const connectedGamesCategory = category({
  key: 'connected_games_category',
  title: t.CONNECTED_GAMES_CATEGORY_TITLE,
  sidebarTitle: t.CONNECTED_GAMES,
  getSearchTerms: () => [intl.string(t.CONNECTED_GAMES)],
  useDescription,

  useTrailing: () => {
    const [front, back] = useSocialGames().games;

    return (
      front && (
        <StackedIcons front={<GameIcon game={front} size={48} />} back={back && <GameIcon game={back} size={40} />} />
      )
    );
  },

  onShow: () => void loadAuthorizedApps(),

  items: [
    gameFriendMessages,
    messagesInGames,
    noGames,
    related({ key: 'connected_games_related_settings', items: [authorizedAppsLink] }),
  ],
});
