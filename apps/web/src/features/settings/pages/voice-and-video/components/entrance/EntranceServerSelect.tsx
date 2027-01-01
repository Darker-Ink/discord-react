import { ALL_SERVERS, getEntranceSound } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Emoji, GuildIcon, Heading, SearchableSelect, Text, VoiceNormalIcon } from 'discord-mana';
import { useOrderedGuilds } from '@/features/guild-list';
import { useClientStore } from '@/shared/hooks/useClientStore';
import styles from './EntranceSounds.module.css';
import { useSound } from './useSound';

/** The sound that a server has for itself. */
const OwnSound = ({ guildId }: { guildId: string }) => {
  const entrance = useClientStore('userSettings', ({ settings }) => getEntranceSound(settings, guildId));
  const { sound } = useSound(entrance);

  if (!sound || entrance?.isInherited) {
    return null;
  }

  return (
    <div className={styles.pill}>
      {(sound.emoji_id ?? sound.emoji_name) ? (
        <Emoji emojiId={sound.emoji_id} emojiName={sound.emoji_name} className={styles.pillIcon} />
      ) : (
        <VoiceNormalIcon size="xs" color="currentColor" />
      )}

      <Text variant="body-xs/medium" className={styles.pillText}>
        {sound.name}
      </Text>
    </div>
  );
};

interface EntranceServerSelectProps {
  guildId: string;
  onChange: (guildId: string) => void;
}

export const EntranceServerSelect = ({ guildId, onChange }: EntranceServerSelectProps) => {
  const guilds = useOrderedGuilds();
  const title = intl.string(t.PROFILE_CUSTOMIZATION_GUILD_SELECT_TITLE);

  const options = [
    {
      id: ALL_SERVERS,
      value: ALL_SERVERS,
      label: intl.string(t.CALL_SOUNDS_SETTINGS_GLOBAL_GUILD_SEARCH),
      trailing: <OwnSound guildId={ALL_SERVERS} />,
    },
    ...guilds.map((guild) => ({
      id: guild.id,
      value: guild.id,
      label: guild.name,
      leading: <GuildIcon guild={guild} size="Smol" />,
      trailing: <OwnSound guildId={guild.id} />,
    })),
  ];

  return (
    <div className={styles.server}>
      <Heading variant="body-md/medium" className={styles.title}>
        {title}
      </Heading>

      <SearchableSelect
        label={title}
        hideLabel
        required
        placeholder={intl.string(t.PROFILE_CUSTOMIZATION_GUILD_SELECT_PLACEHOLDER)}
        selectionMode="single"
        value={guildId}
        options={options}
        onSelectionChange={(id: unknown) => {
          if (typeof id === 'string') {
            onChange(id);
          }
        }}
      />
    </div>
  );
};
