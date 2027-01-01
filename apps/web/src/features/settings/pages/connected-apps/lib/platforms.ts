import { CONNECTED_ACCOUNT_PLATFORMS } from 'discord-mana';

const icons = import.meta.glob<string>('@/features/settings/pages/connected-apps/assets/services/*.svg', {
  eager: true,
  import: 'default',
});

const iconsByName = new Map(Object.entries(icons).map(([path, icon]) => [path.replace(/^.*\/|\.svg$/g, ''), icon]));

/** They can stay connected, but nobody can connect them anymore, or not like this. */
const CLOSED: ReadonlySet<string> = new Set([
  'battlenet',
  'instagram',
  'leagueoflegends',
  'mastodon',
  'meta_quest_or_horizon',
  'riotgames',
  'samsung',
  'skype',
  'tiktok',
  'twitter_legacy',
]);

/** Their apps do it now. From these dates on, roles can't ask for the old connections anymore. */
const LEGACY_DATES: ReadonlyMap<string, Date> = new Map([
  ['battlenet', new Date('2026-09-22T00:00:00-07:00')],
  ['leagueoflegends', new Date('2026-07-10T00:00:00-07:00')],
  ['riotgames', new Date('2026-07-10T00:00:00-07:00')],
]);

const WITH_DETAILS: ReadonlySet<string> = new Set([
  'bluesky',
  'ebay',
  'letterboxd',
  'mastodon',
  'paypal',
  'reddit',
  'steam',
  'tiktok',
  'twitter',
  'twitter_legacy',
]);

const WITH_ACTIVITY: ReadonlySet<string> = new Set(['crunchyroll', 'playstation', 'spotify', 'xbox']);

const WITH_FRIENDS: ReadonlySet<string> = new Set(['facebook']);

/** Connected through their app as well. */
const WITH_APP: ReadonlySet<string> = new Set(['crunchyroll', 'playstation', 'xbox']);

export interface Platform {
  type: string;
  name: string;
  lightIcon?: string;
  darkIcon?: string;

  canBeAdded: boolean;
  isLegacy: boolean;

  /** For legacy ones, when roles stop working with them. */
  rolesEndAt?: Date;

  /** Like how old an account is. */
  hasDetails: boolean;

  /** What the user does there can be their status. */
  hasActivity: boolean;

  hasFriends: boolean;
  hasApp: boolean;
}

const platforms = new Map(
  Object.entries(CONNECTED_ACCOUNT_PLATFORMS).map(([type, { name }]): [string, Platform] => [
    type,
    {
      type,
      name,
      lightIcon: iconsByName.get(type) ?? iconsByName.get(`${type}-light`),
      darkIcon: iconsByName.get(type) ?? iconsByName.get(`${type}-dark`),
      canBeAdded: !CLOSED.has(type),
      isLegacy: LEGACY_DATES.has(type),
      rolesEndAt: LEGACY_DATES.get(type),
      hasDetails: WITH_DETAILS.has(type),
      hasActivity: WITH_ACTIVITY.has(type),
      hasFriends: WITH_FRIENDS.has(type),
      hasApp: WITH_APP.has(type),
    },
  ]),
);

export const getPlatform = (type: string) => platforms.get(type);

const compare = (a: string | boolean, b: string | boolean) => {
  return a < b ? -1 : Number(a > b);
};

/** What can be connected: what isn't yet first, then what has the most to offer. */
export const getAddablePlatforms = (connectedTypes: ReadonlySet<string>) => {
  return [...platforms.values()]
    .filter(({ canBeAdded }) => canBeAdded)
    .toSorted(
      (a, b) =>
        compare(connectedTypes.has(a.type), connectedTypes.has(b.type)) ||
        compare(!a.hasDetails, !b.hasDetails) ||
        compare(!a.hasActivity, !b.hasActivity) ||
        compare(a.name, b.name),
    );
};
