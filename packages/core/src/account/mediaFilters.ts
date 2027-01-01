import { ContentRedaction, ExplicitContentFilter, TeenDefault } from '@core/constants';
import type { AccountState } from '@core/stores/account';
import type { User } from '@core/types';
import { getUserSetting, type UserSettings } from '@core/userSettings';
import { hasTeenDefault, isKnownAdult } from './ageGates';

export type MediaPlace = 'friends' | 'others' | 'guilds';

/** What happens to pictures in each place. */
export type MediaFilters = Record<MediaPlace, ContentRedaction>;

export interface MediaFilterSource {
  settings: UserSettings | null;
  user: User | null;
  account: AccountState;
}

const { SHOW, BLUR, BLOCK } = ContentRedaction;

const TEEN_DEFAULTS: MediaFilters = { friends: BLUR, others: BLOCK, guilds: BLUR };

/** What someone gets who never changed it. An older setting still counts for sexual media. */
const getSexualDefaults = ({ settings, user }: MediaFilterSource): MediaFilters => {
  const filter = getUserSetting(settings, 'explicitContentFilter');
  const visible = user?.nsfw_allowed === false ? BLUR : SHOW;

  return {
    friends: filter === ExplicitContentFilter.Everyone ? BLOCK : visible,
    others: filter === ExplicitContentFilter.Nobody ? visible : BLOCK,
    guilds: visible,
  };
};

const getGraphicDefaults = ({ user }: MediaFilterSource): MediaFilters => {
  return user?.nsfw_allowed === false ? TEEN_DEFAULTS : { friends: SHOW, others: BLOCK, guilds: SHOW };
};

const withDefaults = (
  chosen: MediaFilters,
  source: MediaFilterSource,
  getDefaults: (source: MediaFilterSource) => MediaFilters,
): MediaFilters => {
  const { account, user } = source;
  const isLimited = hasTeenDefault(account, TeenDefault.SensitiveContent) && !isKnownAdult(user);
  const defaults = isLimited ? TEEN_DEFAULTS : getDefaults(source);

  return {
    friends: chosen.friends || defaults.friends,
    others: chosen.others || defaults.others,
    guilds: chosen.guilds || defaults.guilds,
  };
};

export const getSexualMediaFilters = (source: MediaFilterSource) => {
  const { explicitContentFriendDm, explicitContentNonFriendDm, explicitContentGuilds } = getUserSetting(
    source.settings,
    'explicitContent',
  );

  return withDefaults(
    { friends: explicitContentFriendDm, others: explicitContentNonFriendDm, guilds: explicitContentGuilds },
    source,
    getSexualDefaults,
  );
};

export const getGraphicMediaFilters = (source: MediaFilterSource) => {
  const { goreContentFriendDm, goreContentNonFriendDm, goreContentGuilds } = getUserSetting(
    source.settings,
    'goreContent',
  );

  return withDefaults(
    { friends: goreContentFriendDm, others: goreContentNonFriendDm, guilds: goreContentGuilds },
    source,
    getGraphicDefaults,
  );
};
