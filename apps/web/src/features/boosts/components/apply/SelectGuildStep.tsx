import { GuildFeature, hasGuildFeature, type Guild } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Clickable, GuildIcon, Modal, SearchBar, Text } from 'discord-mana';
import { useState } from 'react';
import { useOrderedGuilds } from '@/features/guild-list';
import { getLevelName } from '@/features/boosts/lib/levelName';
import { isFuzzyMatch } from '@/shared/lib/isFuzzyMatch';
import styles from './SelectGuildStep.module.css';
import type { StepProps } from './types';

const NO_IDS: string[] = [];

interface SelectGuildStepProps extends StepProps {
  isTransfer?: boolean;

  /** Where the boosts are already. */
  hiddenIds?: string[];

  onSelect: (guild: Guild) => void;
}

/** Which server the boosts go to. */
export const SelectGuildStep = ({
  isTransfer = false,
  hiddenIds = NO_IDS,
  onSelect,
  onClose,
  transitionState,
}: SelectGuildStepProps) => {
  const [query, setQuery] = useState('');
  const placeholder = intl.string(t.PREMIUM_GUILD_SUBSCRIBE_SEARCH_GUILD_PLACEHOLDER);

  const guilds = useOrderedGuilds().filter((guild) => {
    return (
      !hasGuildFeature(guild, GuildFeature.Hub) && !hiddenIds.includes(guild.id) && isFuzzyMatch(query, guild.name)
    );
  });

  return (
    <Modal
      transitionState={transitionState}
      onClose={onClose}
      size="md"
      title={intl.string(
        isTransfer
          ? t.PREMIUM_GUILD_SUBSCRIBE_SELECT_GUILD_TRANSFER_HEADER
          : t.PREMIUM_GUILD_SUBSCRIBE_SELECT_GUILD_HEADER,
      )}
      input={
        <SearchBar
          placeholder={placeholder}
          aria-label={placeholder}
          query={query}
          onChange={setQuery}
          onClear={() => setQuery('')}
        />
      }
      actions={[]}
    >
      {guilds.length === 0 && (
        <div className={styles.nothing}>
          <Text variant="body-md/normal">{intl.string(t.PREMIUM_GUILD_SUBSCRIPTION_APPLY_GUILD_NOT_FOUND)}</Text>
        </div>
      )}

      {guilds.map((guild) => (
        <Clickable key={guild.id} className={styles.guild} onClick={() => onSelect(guild)}>
          <GuildIcon className={styles.icon} guild={guild} size={GuildIcon.Sizes.SMALL} active />

          <div className={styles.text}>
            <Text className={styles.name} variant="body-md/normal">
              {guild.name}
            </Text>

            <Text className={styles.level} variant="body-xs/normal" color="text-muted">
              {getLevelName(guild.premium_tier)}
            </Text>
          </div>

          <Text className={styles.action} variant="body-sm/medium" color="text-overlay-light">
            {intl.string(isTransfer ? t.PREMIUM_GUILD_SUBSCRIPTION_TRANSFER_HERE : t.PREMIUM_GUILD_SUBSCRIPTION)}
          </Text>
        </Clickable>
      ))}
    </Modal>
  );
};
