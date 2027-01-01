import { intl, t } from '@discord/i18n';
import { ClanGuildIcon, GuildTagChip, Select } from 'discord-mana';
import type { ProfileForm } from '@/features/profile-form/hooks/useProfileForm';
import { useTagOptions } from '@/features/profile-form/hooks/useTagOptions';
import { ProfileSection } from './ProfileSection';
import styles from './ServerTagSection.module.css';

const ICON_SIZE = 32;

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
