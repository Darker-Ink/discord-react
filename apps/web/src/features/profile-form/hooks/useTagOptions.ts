import { GuildFeature, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { getPrimaryGuild, type APIProfileUser } from 'discord-mana';
import { useOrderedGuilds } from '@/features/guild-list';
import { useClientStore } from '@/shared/hooks/useClientStore';
import type { ProfileForm } from './useProfileForm';

export interface TagOption {
  id: string;
  name: string;
  icon: string | null;
  tag: string;
  badge: string | null;
}

const toOption = ({ id, name, icon, profile }: Guild): TagOption[] => {
  return profile?.tag ? [{ id, name, icon, tag: profile.tag, badge: profile.badge ?? null }] : [];
};

/** The servers with a tag that the user is a full member of, and the one whose tag they have now. */
export const useTagOptions = ({ user, saved, draft }: ProfileForm) => {
  const guilds = useOrderedGuilds();
  const members = useClientStore('members', (state) => state.members);
  const current = getPrimaryGuild(user as APIProfileUser);
  const chosenId = draft.tagGuildId === undefined ? saved.tagGuildId : draft.tagGuildId;

  const options = guilds
    .filter(({ id, features }) => {
      const member = members[id]?.[user.id];

      return features.includes(GuildFeature.GuildTags) && member?.joined_at && !member.pending;
    })
    .flatMap(toOption);

  // They may have left it since.
  if (current && current.guildId === chosenId && !options.some(({ id }) => id === current.guildId)) {
    options.push({
      id: current.guildId,
      name: intl.string(t.USER_SETTINGS_GUILD_TAG_UNKNOWN_SERVER),
      icon: null,
      tag: current.tag,
      badge: typeof current.badge === 'string' ? current.badge : null,
    });
  }

  return { options, chosenId, hasTag: current !== null };
};
