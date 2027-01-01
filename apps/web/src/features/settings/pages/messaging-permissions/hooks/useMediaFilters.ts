import {
  AgeGatedFeature,
  ContentRedaction,
  getGraphicMediaFilters,
  getSexualMediaFilters,
  isBlockedByAge,
  type MediaFilters,
  type MediaFilterSource,
} from '@discord/core';
import { openAgeCheck } from '@/features/settings/lib/ageNotices';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

export type MediaKind = 'sexual' | 'graphic';

const READERS = { sexual: getSexualMediaFilters, graphic: getGraphicMediaFilters };

const save = (kind: MediaKind, { friends, others, guilds }: MediaFilters) => {
  if (kind === 'sexual') {
    client.settings.set('explicitContent', {
      explicitContentFriendDm: friends,
      explicitContentNonFriendDm: others,
      explicitContentGuilds: guilds,
    });
  } else {
    client.settings.set('goreContent', {
      goreContentFriendDm: friends,
      goreContentNonFriendDm: others,
      goreContentGuilds: guilds,
    });
  }
};

const getSource = (): MediaFilterSource => {
  const { userSettings, currentUser, account } = client.stores;

  return {
    settings: userSettings.getState().settings,
    user: currentUser.getState().user,
    account: account.getState(),
  };
};

/** Showing everything needs an age check first in some countries. */
const change = (kind: MediaKind, changes: Partial<MediaFilters>) => {
  const source = getSource();
  const isShown = Object.values(changes).includes(ContentRedaction.SHOW);

  if (isShown && isBlockedByAge(source.account, source.user, AgeGatedFeature.SensitiveContentSettings)) {
    openAgeCheck();
  } else {
    save(kind, { ...READERS[kind](source), ...changes });
  }
};

export const useMediaFilters = (kind: MediaKind) => {
  const settings = useClientStore('userSettings', (state) => state.settings);
  const user = useClientStore('currentUser', (state) => state.user);
  const account = useClientStore('account', (state) => state);

  return {
    filters: READERS[kind]({ settings, user, account }),
    canShow: user?.nsfw_allowed ?? true,
    change: (changes: Partial<MediaFilters>) => change(kind, changes),
  };
};
