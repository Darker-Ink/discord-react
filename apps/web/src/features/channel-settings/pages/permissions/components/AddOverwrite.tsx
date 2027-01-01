import { getSortedRoles, type Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { OverwriteType } from 'discord-api-types/v10';
import {
  Avatar,
  Combobox,
  ComboboxInput,
  ComboboxListbox,
  Dialog,
  getDefaultAvatarURL,
  getRoleColorString,
  Text,
} from 'discord-mana';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { useOverwrites } from '@/features/channel-settings/pages/permissions/hooks/useOverwrites';
import { selectOverwrite } from '@/features/channel-settings/pages/permissions/lib/overwritesDraft';
import { useGuildPeople } from '@/shared/hooks/useGuildPeople';
import { client } from '@/shared/lib/client';
import { getUserTag, type Person } from '@/shared/lib/names';
import { untilChange } from '@/shared/lib/untilChange';
import styles from './AddOverwrite.module.css';

const RoleOption = ({ role }: { role: Role }) => (
  <div className={styles.role}>
    <Text
      variant="body-md/medium"
      color="text-strong"
      className={styles.name}
      style={{ color: getRoleColorString(role) ?? undefined }}
    >
      {role.name}
    </Text>

    <Text variant="body-xs/normal" color="text-subtle">
      {intl.string(t.ROLE)}
    </Text>
  </div>
);

const PersonOption = ({ person }: { person: Person }) => {
  const tag = getUserTag(person);

  return (
    <div className={styles.person}>
      <Avatar size="SIZE_32" src={getDefaultAvatarURL(person, 32)} aria-label={person.username} />

      <div className={styles.names}>
        <Text variant="body-md/normal" className={styles.name}>
          {person.nick ?? tag}
        </Text>

        {person.nick && (
          <Text variant="body-xs/normal" color="text-muted" className={styles.name}>
            {tag}
          </Text>
        )}
      </div>
    </div>
  );
};

/** Gives a role or member permissions of their own. */
export const AddOverwrite = ({ onClose }: { onClose: () => void }) => {
  const { channel, guild } = useOpenChannel();
  const { overwrites } = useOverwrites();
  const people = useGuildPeople(guild.id).filter(({ id }) => !(id in overwrites));
  const roles = getSortedRoles(guild).filter(({ id }) => !(id in overwrites));

  const options = [
    ...roles.map((role) => ({ id: role.id, value: role.id, label: role.name })),
    ...people
      .toSorted((a, b) => a.username.toLowerCase().localeCompare(b.username.toLowerCase()))
      .map((person) => ({ id: person.id, value: person.id, label: getUserTag(person) })),
  ];

  const add = async (id: string) => {
    const type = id in guild.roles ? OverwriteType.Role : OverwriteType.Member;

    await untilChange(
      client.stores.channels,
      ({ channels }) => channels[channel.id],
      () => client.channels.setOverwrite(channel.id, { id, type, allow: '0', deny: '0' }),
    );

    selectOverwrite(id);
  };

  const renderOption = ({ id }: { id: string }) => {
    const person = people.find((other) => other.id === id);

    return person ? <PersonOption person={person} /> : <RoleOption role={guild.roles[id]} />;
  };

  return (
    <Dialog className={styles.popout} aria-label={intl.string(t.DESKTOP_ADD_COLON)}>
      <Combobox
        selectionMode="single"
        value={null}
        options={options}
        onSelectionChange={(id: string | null | undefined) => {
          if (id) {
            add(id).catch(() => undefined);
          }

          onClose();
        }}
      >
        <div className={styles.search}>
          <ComboboxInput
            label={intl.string(t.DESKTOP_ADD_COLON)}
            placeholder={intl.string(t.OVERWRITE_AUTOCOMPLETE_PLACEHOLDER)}
            onQueryChange={(event) => client.members.find([guild.id], event.target.value)}
          />
        </div>

        <ComboboxListbox maxVisibleItems={7} renderListItem={renderOption} />
      </Combobox>
    </Dialog>
  );
};
