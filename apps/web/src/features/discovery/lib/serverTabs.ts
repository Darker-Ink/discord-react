import { t, type TextSource } from '@discord/i18n';

export type ServerTabId = 'featured' | 'gaming' | 'music' | 'entertainment' | 'tech' | 'education' | 'hubs';

export interface ServerTab {
  id: ServerTabId;
  label: TextSource;
  title: TextSource;
  description: TextSource;

  /** What's above its servers. Hubs have their own. */
  listTitle?: TextSource;

  /** Only the page that it starts with and the hubs are about none. */
  categoryId?: number;
}

/** The pages with servers that Discord recommends. */
export const SERVER_TABS: ServerTab[] = [
  {
    id: 'featured',
    label: t.GLOBAL_DISCOVERY_SERVERS_FEATURED_CATEGORY,
    title: t.GUILD_DISCOVERY_HOME_TITLE,
    description: t.GUILD_DISCOVERY_HOME_SUBTITLE,
    listTitle: t.GLOBAL_DISCOVERY_SERVERS_POPULAR_FEATURED,
  },
  {
    id: 'gaming',
    label: t.GLOBAL_DISCOVERY_SERVERS_GAMING_CATEGORY,
    title: t.GLOBAL_DISCOVERY_SERVERS_GAMING_CATEGORY,
    description: t.GLOBAL_DISCOVERY_SERVERS_GAMING_DESCRIPTION,
    listTitle: t.GLOBAL_DISCOVERY_SERVERS_POPULAR_GAMING,
    categoryId: 1,
  },
  {
    id: 'music',
    label: t.GLOBAL_DISCOVERY_SERVERS_MUSIC_CATEGORY,
    title: t.GLOBAL_DISCOVERY_SERVERS_MUSIC_CATEGORY,
    description: t.GLOBAL_DISCOVERY_SERVERS_MUSIC_DESCRIPTION,
    listTitle: t.GLOBAL_DISCOVERY_SERVERS_POPULAR_MUSIC,
    categoryId: 2,
  },
  {
    id: 'entertainment',
    label: t.GLOBAL_DISCOVERY_SERVERS_ENTERTAINMENT_CATEGORY,
    title: t.GLOBAL_DISCOVERY_SERVERS_ENTERTAINMENT_CATEGORY,
    description: t.GLOBAL_DISCOVERY_SERVERS_ENTERTAINMENT_DESCRIPTION,
    listTitle: t.GLOBAL_DISCOVERY_SERVERS_POPULAR_ENTERTAINMENT,
    categoryId: 3,
  },
  {
    id: 'tech',
    label: t.GLOBAL_DISCOVERY_SERVERS_TECH_CATEGORY,
    title: t.GLOBAL_DISCOVERY_SERVERS_TECH_CATEGORY,
    description: t.GLOBAL_DISCOVERY_SERVERS_TECH_DESCRIPTION,
    listTitle: t.GLOBAL_DISCOVERY_SERVERS_POPULAR_TECH,
    categoryId: 5,
  },
  {
    id: 'education',
    label: t.GLOBAL_DISCOVERY_SERVERS_EDUCATION_CATEGORY,
    title: t.GLOBAL_DISCOVERY_SERVERS_EDUCATION_CATEGORY,
    description: t.GLOBAL_DISCOVERY_SERVERS_EDUCATION_DESCRIPTION,
    listTitle: t.GLOBAL_DISCOVERY_SERVERS_POPULAR_EDUCATION,
    categoryId: 6,
  },
  {
    id: 'hubs',
    label: t.GLOBAL_DISCOVERY_SERVERS_HUBS_CATEGORY,
    title: t.GLOBAL_DISCOVERY_SERVERS_HUB_TITLE,
    description: t.GLOBAL_DISCOVERY_SERVERS_HUB_DESCRIPTION,
  },
];
