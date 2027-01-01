import { intl, t } from '@discord/i18n';
import { ClydeIcon, GuildIcon, GuildIconSizes, SearchableSelect, Text } from 'discord-mana';
import { useEffect } from 'react';
import { useOrderedGuilds } from '@/features/guild-list';
import { windowStore } from '@/features/settings/lib/navigation/windowStore';
import { accountSetting } from '@/features/settings/lib/values';
import {
  ALL_GUILDS,
  getSelectedGuildId,
  selectGuild,
  useSelectedGuildId,
} from '@/features/settings/pages/messaging-permissions/lib/selectedGuild';
import styles from './GuildPicker.module.css';

const restrictedGuilds = accountSetting('restrictedGuildIds');
const isRestrictedByDefault = accountSetting('defaultGuildsRestricted');

/** Picks the server that the switches under it are about. */
export const GuildPicker = () => {
  const selectedId = useSelectedGuildId();
  const guilds = useOrderedGuilds();
  const restricted = restrictedGuilds.useValue();
  const isRestricted = isRestrictedByDefault.useValue();
  const firstId = guilds[0]?.id;

  // A search finds the switches of one server, because there are more words in them.
  useEffect(
    () =>
      windowStore.subscribe(({ query }, { query: previous }) => {
        const isSearching = query.trim() !== '';

        if (isSearching === (previous.trim() !== '')) {
          return;
        }

        if (isSearching && firstId && getSelectedGuildId() === ALL_GUILDS) {
          selectGuild(firstId);
        } else if (!isSearching) {
          selectGuild(ALL_GUILDS);
        }
      }),
    [firstId],
  );

  const exceptions = guilds.filter(({ id }) => restricted.includes(id) !== isRestricted).length;

  return (
    <>
      <SearchableSelect
        selectionMode="single"
        value={selectedId}
        onSelectionChange={(id: unknown) => {
          if (typeof id === 'string') {
            selectGuild(id);
          }
        }}
        options={[
          {
            id: ALL_GUILDS,
            value: ALL_GUILDS,
            label: intl.string(t.PRIVACY_AND_SAFETY_ALL_SERVERS_OPTION_TITLE),
            leading: (
              <div className={styles.allIcon}>
                <ClydeIcon size="sm" color="white" aria-hidden className={styles.icon} />
              </div>
            ),
          },
          ...guilds.map((guild) => ({
            id: guild.id,
            value: guild.id,
            label: guild.name,
            leading: <GuildIcon guild={guild} size={GuildIconSizes.SMALLER} active className={styles.icon} />,
          })),
        ]}
      />

      {selectedId === ALL_GUILDS && exceptions > 0 && (
        <Text variant="body-sm/normal" color="text-subtle" className={styles.exceptions}>
          {intl.format(t.PRIVACY_AND_SAFETY_SOCIAL_PERMISSIONS_DM_SETTING_OVERRIDES_DESCRIPTION, {
            count: exceptions,

            countHook: (text, key) => (
              <Text key={key} tag="span" variant="body-sm/normal" color="text-default">
                {text}
              </Text>
            ),
          })}
        </Text>
      )}
    </>
  );
};
