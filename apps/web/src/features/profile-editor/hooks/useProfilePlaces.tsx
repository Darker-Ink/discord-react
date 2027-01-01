import type { Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ClydeIcon, GuildIcon, tokens, type ListboxOption } from 'discord-mana';
import { useMemo } from 'react';
import { useOrderedGuilds } from '@/features/guild-list';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentRoute } from '@/shared/hooks/useCurrentRoute';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import styles from './useProfilePlaces.module.css';

const MAIN = 'main';

/** The main profile, and the one in every server. The server that the user is in comes first. */
export const useProfilePlaces = (originGuildId: string | null) => {
  const guilds = useOrderedGuilds();
  const userId = useCurrentUser()?.id ?? '';
  const members = useClientStore('members', (state) => state.members);
  const { guildId: openId } = useCurrentRoute();
  const firstId = originGuildId ?? openId;

  return useMemo((): ListboxOption<string | null>[] => {
    const toOption = (guild: Guild) => ({
      id: guild.id,
      value: guild.id,
      label: guild.name,
      description: members[guild.id]?.[userId]?.nick ?? undefined,
      leading: <GuildIcon guild={guild} size="Mini" active className={styles.icon} aria-hidden />,
    });

    const sorted = guilds.toSorted((a, b) => Number(b.id === firstId) - Number(a.id === firstId));

    return [
      {
        id: MAIN,
        value: null,
        label: intl.string(t.MAIN_PROFILE),
        leading: <ClydeIcon size="refresh_sm" color={tokens.colors.ICON_DEFAULT.css} />,
      },
      ...sorted.map(toOption),
    ];
  }, [guilds, members, userId, firstId]);
};
