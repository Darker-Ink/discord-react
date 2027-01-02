import { GuildMFALevel } from 'discord-api-types/v10';
import type { Guild } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { AppsIcon, TrashIcon, WindowLaunchIcon } from 'discord-mana';
import { hasMembersPage, openMembers } from '@/features/members/lib/membersPage';
import { closeLayer, type LayerPage, type LayerPageGroup } from '@/features/settings';
import { OnboardingBadge } from '@/features/server-settings/components/OnboardingBadge';
import { goToAppDirectory } from '@/features/server-settings/lib/goToAppDirectory';
import { openDeleteServer } from '@/features/server-settings/lib/openDeleteServer';
import { canOpenPage, getPageLabel, SERVER_PAGES, type ServerPageKey } from '@/features/server-settings/lib/pageList';
import { PAGE_CONTENTS } from '@/features/server-settings/lib/pages';
import { useGuildTemplate } from '@/features/server-settings/pages/template/hooks/useGuildTemplate';
import { profileDraft } from '@/features/server-settings/pages/profile/lib/profileValues';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { useGuildPermissions } from '@/shared/hooks/useGuildPermissions';
import { GUILD_SETTINGS_PERMISSIONS } from '@/shared/lib/guildSettingsPermissions';
import styles from './useServerPages.module.css';

const GROUPS: { key: string; label?: PlainMessage; pages: ServerPageKey[] }[] = [
  { key: 'expressions', label: t.GUILD_SETTINGS_SECTION_TITLE_EXPRESSION, pages: ['emoji', 'stickers', 'soundboard'] },
  { key: 'people', label: t.GUILD_SETTINGS_SECTION_TITLE_PEOPLE, pages: ['members', 'roles', 'invites', 'access'] },
  { key: 'apps', label: t.GUILD_SETTINGS_SECTION_TITLE_APPS, pages: ['integrations'] },
  { key: 'moderation', label: t.MODERATION, pages: ['safety', 'audit-log', 'bans', 'automod'] },
  { key: 'community', pages: ['community', 'onboarding', 'insights'] },
];

/** For what leaves the settings. */
const LINK_MARK = <WindowLaunchIcon className={styles.link} size="xs" color="var(--interactive-text-default)" />;

/** The pages of a server that the user can open, in their groups. Empty when they can't open any. */
export const useServerPages = (guild: Guild): LayerPageGroup[] => {
  const user = useCurrentUser();
  const { canAny } = useGuildPermissions(guild.id);

  // With a new name already before it's saved.
  const name = profileDraft.useState().changes.name ?? guild.name;

  const isTemplateOld = useGuildTemplate(guild.id)?.is_dirty;

  if (!canAny(...GUILD_SETTINGS_PERMISSIONS)) {
    return [];
  }

  /** Communities have this page in their channel list. */
  const membersLink: LayerPage = {
    key: 'members',
    label: intl.string(SERVER_PAGES.members.label),
    icon: SERVER_PAGES.members.icon,
    badge: LINK_MARK,

    onClick: () => {
      closeLayer();
      openMembers(guild.id);
    },
  };

  const appDirectoryLink: LayerPage = {
    key: 'app-directory',
    label: intl.string(t.APP_DIRECTORY),
    icon: AppsIcon,
    badge: LINK_MARK,
    onClick: goToAppDirectory,
  };

  const toPages = (keys: ServerPageKey[]): LayerPage[] => {
    return keys.flatMap((key) => {
      const content = PAGE_CONTENTS[key];
      const { icon } = SERVER_PAGES[key];

      if (!content || !canOpenPage(key, guild, canAny)) {
        return [];
      }

      return key === 'members' && hasMembersPage(guild)
        ? [membersLink]
        : [
            {
              key,
              label: getPageLabel(key, guild),
              icon,
              badge: key === 'onboarding' && <OnboardingBadge guild={guild} />,
              ...content,
            },
          ];
    });
  };

  const isOwner = guild.owner_id === user?.id;
  const needsMfa = guild.mfa_level === GuildMFALevel.Elevated && !user?.mfa_enabled;

  const deleteItem: LayerPage = {
    key: 'delete',
    label: intl.string(t.DELETE_SERVER),
    icon: TrashIcon,
    isDestructive: true,
    onClick: () => openDeleteServer(guild),
  };

  const groups: LayerPageGroup[] = [
    {
      key: 'server',
      label: name || intl.string(t.SERVER_SETTINGS),
      pages: toPages(['profile', 'tag', 'engagement', 'boost-perks']),
    },

    ...GROUPS.map(({ key, label, pages }) => ({
      key,
      label: label && intl.string(label),
      pages: [...toPages(pages), ...(key === 'apps' ? [appDirectoryLink] : [])],
    })),

    {
      key: 'end',

      pages: [
        ...toPages(['template']).map((page) => ({ ...page, badge: isTemplateOld && <span className={styles.dot} /> })),
        ...(isOwner && !needsMfa ? [deleteItem] : []),
      ],
    },
  ];

  return groups.filter(({ pages }) => pages.length > 0);
};
