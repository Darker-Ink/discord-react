import { intl, t } from '@discord/i18n';
import { GuildIcon, SearchableSelect } from 'discord-mana';
import { useOrderedGuilds } from '@/features/guild-list';
import { useHasProfileChanges } from '@/features/settings/pages/profiles/hooks/useHasProfileChanges';
import { chooseProfileServer } from '@/features/settings/pages/profiles/lib/profileStore';
import { ProfileSection } from './ProfileSection';
import styles from './ServerPicker.module.css';

/** Which server the profile is for. It can't change before the changes for this one are saved. */
export const ServerPicker = ({ guildId }: { guildId: string }) => {
  const guilds = useOrderedGuilds();
  const hasChanges = useHasProfileChanges();

  return (
    <ProfileSection title={intl.string(t.PROFILE_CUSTOMIZATION_GUILD_SELECT_TITLE)} className={styles.section}>
      <SearchableSelect
        label={intl.string(t.PROFILE_CUSTOMIZATION_GUILD_SELECT_TITLE)}
        hideLabel
        placeholder={intl.string(t.PROFILE_CUSTOMIZATION_GUILD_SELECT_PLACEHOLDER)}
        required
        disabled={hasChanges}
        selectionMode="single"
        value={guildId}
        options={guilds.map((guild) => ({
          id: guild.id,
          value: guild.id,
          label: guild.name,
          leading: <GuildIcon guild={guild} size="Smol" />,
        }))}
        onSelectionChange={(id: unknown) => {
          if (typeof id === 'string') {
            chooseProfileServer(id);
          }
        }}
      />
    </ProfileSection>
  );
};
