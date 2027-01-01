import { AgeGatedFeature, hasTeenDefault, isBlockedByAge, isKnownTeen, TeenDefault } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { accountModals } from '@/features/account';
import { openAgeCheck, useAgeNotice } from '@/features/settings/lib/ageNotices';
import { category, custom, toggle } from '@/features/settings/lib/nodes/define';
import { accountSetting } from '@/features/settings/lib/values';
import { GuildPicker } from '@/features/settings/pages/messaging-permissions/components/GuildPicker';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { helpArticle } from '@/shared/lib/helpArticle';
import { allows } from './friendSources';
import { ALL_GUILDS, getSelectedGuildId, useSelectedGuildId } from './selectedGuild';

const MESSAGE_REQUESTS_ARTICLE = '7924992471191';

type GuildList = 'restrictedGuildIds' | 'messageRequestRestrictedGuildIds';

const friendSources = accountSetting('friendSourceFlags');
const restrictedGuilds = accountSetting('restrictedGuildIds');
const isRestrictedByDefault = accountSetting('defaultGuildsRestricted');
const unfilteredGuilds = accountSetting('messageRequestRestrictedGuildIds');
const isUnfilteredByDefault = accountSetting('defaultMessageRequestRestricted');

const setForGuild = (list: GuildList, guildId: string, isInList: boolean) => {
  const { guilds } = client.stores.guilds.getState();
  const others = client.settings.get(list).filter((id) => id !== guildId && guilds[id]);

  client.settings.set(list, isInList ? [...others, guildId] : others);
};

const getAllGuildIds = () => Object.keys(client.stores.guilds.getState().guilds);

/** Then friend requests from servers need direct messages too, so the switch is about both. */
const useIncludesFriendRequests = () => {
  const flags = friendSources.useValue();

  return allows(flags, 'MutualGuilds') && !allows(flags, 'Everyone');
};

const useIsHub = () => {
  const guildId = useSelectedGuildId();

  return useClientStore('guilds', ({ guilds }) => (guilds[guildId]?.features as string[] | undefined)?.includes('HUB'));
};

const getDirectMessagesTitle = (includesFriendRequests: boolean) =>
  intl.string(
    includesFriendRequests
      ? t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_DM_AND_FRIENDS_SETTING_TITLE
      : t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_DM_SETTING_TITLE,
  );

const guildPicker = custom({
  key: 'permissions_guild_selector',
  Component: GuildPicker,

  getSearchTerms: () => [
    intl.string(t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_DM_AND_FRIENDS_SETTING_TITLE),
    intl.string(t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_DM_SETTING_TITLE),
    intl.string(t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_MESSAGE_REQUESTS_SETTING_TITLE),
  ],
});

const directMessages = toggle({
  key: 'permissions_dms_setting',
  useTitle: () => getDirectMessagesTitle(useIncludesFriendRequests()),

  useDescription: () => {
    const isForAll = useSelectedGuildId() === ALL_GUILDS;
    const isHub = useIsHub();
    const includesFriendRequests = useIncludesFriendRequests();

    if (isForAll) {
      return intl.string(
        includesFriendRequests
          ? t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_DM_SETTING_GLOBAL_NOTE_WITH_FRIENDS
          : t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_DM_SETTING_GLOBAL_NOTE,
      );
    }

    if (isHub) {
      return intl.string(t.PRIVACY_SETTINGS_DIRECT_MESSAGES_DESC_HUB_V2);
    }

    return intl.string(
      includesFriendRequests
        ? t.PRIVACY_SETTINGS_DIRECT_MESSAGES_DESC_V2_WITH_FRIENDS
        : t.PRIVACY_SETTINGS_DIRECT_MESSAGES_DESC_V2,
    );
  },

  useValue: () => {
    const guildId = useSelectedGuildId();
    const isRestricted = isRestrictedByDefault.useValue();
    const isGuildRestricted = restrictedGuilds.useValue().includes(guildId);

    return !(guildId === ALL_GUILDS ? isRestricted : isGuildRestricted);
  },

  setValue: (isAllowed) => {
    const guildId = getSelectedGuildId();

    if (guildId !== ALL_GUILDS) {
      setForGuild('restrictedGuildIds', guildId, !isAllowed);

      return;
    }

    const setDefault = () => isRestrictedByDefault.setValue(!isAllowed);

    void accountModals.directMessagesDefault.open({
      onNewServersOnly: setDefault,

      onAllServers: () => {
        setDefault();
        restrictedGuilds.setValue(isAllowed ? [] : getAllGuildIds());
      },
    });
  },
});

/** Where the law says so, messages from strangers are always requests for teens. */
const useIsAlwaysFiltered = () => {
  const isLimited = useClientStore('account', (account) => hasTeenDefault(account, TeenDefault.MessageRequests));
  const isTeen = useClientStore('currentUser', ({ user }) => isKnownTeen(user));

  return isLimited && isTeen;
};

/** Without direct messages there's nothing to filter. */
const useIsClosed = () => {
  const guildId = useSelectedGuildId();
  const isRestricted = isRestrictedByDefault.useValue();
  const isGuildRestricted = restrictedGuilds.useValue().includes(guildId);

  return guildId === ALL_GUILDS ? isRestricted : isGuildRestricted;
};

const needsAgeCheck = () => {
  const { account, currentUser } = client.stores;

  return isBlockedByAge(account.getState(), currentUser.getState().user, AgeGatedFeature.DirectMessageSettings);
};

const messageRequests = toggle({
  key: 'permissions_message_requests_setting',
  title: t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_MESSAGE_REQUESTS_SETTING_TITLE,

  useDescription: () =>
    intl.format(
      useIsHub() ? t.PRIVACY_SETTINGS_MESSAGE_REQUESTS_DESC_HUB_V2 : t.PRIVACY_SETTINGS_MESSAGE_REQUESTS_DESC_V2,
      {
        helpdeskArticle: helpArticle(MESSAGE_REQUESTS_ARTICLE),
      },
    ),

  useValue: () => {
    const guildId = useSelectedGuildId();
    const isAlwaysFiltered = useIsAlwaysFiltered();
    const isClosed = useIsClosed();
    const isUnfiltered = isUnfilteredByDefault.useValue();
    const isGuildUnfiltered = unfilteredGuilds.useValue().includes(guildId);

    return isAlwaysFiltered || (!isClosed && !(guildId === ALL_GUILDS ? isUnfiltered : isGuildUnfiltered));
  },

  useIsDisabled: () => {
    const isAlwaysFiltered = useIsAlwaysFiltered();
    const isClosed = useIsClosed();

    return isAlwaysFiltered || isClosed;
  },

  setValue: (isFiltered) => {
    const guildId = getSelectedGuildId();

    if (!isFiltered && needsAgeCheck()) {
      openAgeCheck();

      return;
    }

    if (guildId !== ALL_GUILDS) {
      setForGuild('messageRequestRestrictedGuildIds', guildId, !isFiltered);

      return;
    }

    const setDefault = () => isUnfilteredByDefault.setValue(!isFiltered);

    void accountModals.messageRequestsDefault.open({
      onNewServersOnly: setDefault,

      onAllServers: () => {
        setDefault();
        unfilteredGuilds.setValue(isFiltered ? [] : getAllGuildIds());
      },
    });
  },
});

export const directMessagesCategory = category({
  key: 'permissions_category',
  title: t.DM_PERMISSIONS_CATEGORY_TITLE,
  sidebarTitle: t.DIRECT_MESSAGES,

  useNotice: () => {
    const notice = useAgeNotice();
    const isForAll = useSelectedGuildId() === ALL_GUILDS;

    // It's about the country and not about one server. Only the age check is mentioned here.
    return isForAll && notice?.role === 'status' ? notice : undefined;
  },

  items: [guildPicker, directMessages, messageRequests],
});
