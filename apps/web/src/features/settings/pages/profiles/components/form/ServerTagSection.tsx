import { GuildFeature, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ClanGuildIcon, getPrimaryGuild, GuildTagChip, Select, type APIProfileUser } from 'discord-mana';
import { useOrderedGuilds } from '@/features/guild-list';
import type { ProfileForm } from '@/features/settings/pages/profiles/hooks/useProfileForm';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { ProfileSection } from './ProfileSection';
import styles from './ServerTagSection.module.css';

const ICON_SIZE = 32;

interface TagOption {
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
const useTagOptions = ({ user, saved, draft }: ProfileForm) => {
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

/** Which server's tag is next to the name. Only for who has one to choose. */
export const ServerTagSection = ({ form }: { form: ProfileForm }) => {
  const { options, chosenId, hasTag } = useTagOptions(form);

  if (options.length === 0 && !hasTag) {
    return null;
  }

  return (
    <ProfileSection title={intl.string(t.USER_SETTINGS_GUILD_TAG_TITLE)}>
      <Select
        label={intl.string(t.USER_SETTINGS_GUILD_TAG_TITLE)}
        hideLabel
        description={intl.string(t.USER_SETTINGS_GUILD_TAG_DESCRIPTION)}
        selectionMode="single"
        clearable={chosenId !== null}
        value={chosenId}
        onSelectionChange={(guildId) => form.change({ tagGuildId: guildId as string | null })}
        options={options.map(({ id, name, icon, tag, badge }) => ({
          id,
          value: id,
          label: name,
          leading: <ClanGuildIcon guildId={id} guildName={name} guildIcon={icon} iconSize={ICON_SIZE} />,

          trailing: (
            <GuildTagChip
              className={styles.tag}
              guildId={id}
              guildTag={tag}
              guildBadge={badge}
              badgeSize={16}
              textColor="interactive-text-default"
              textVariant="body-sm/semibold"
            />
          ),
        }))}
      />
    </ProfileSection>
  );
};
