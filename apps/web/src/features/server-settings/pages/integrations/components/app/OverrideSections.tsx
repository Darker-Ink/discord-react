import { Permissions, type Guild, type GuildCommand } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ApplicationCommandPermissionType } from 'discord-api-types/v10';
import { clsx } from 'clsx';
import { Button, CircleInformationIcon, InlineNotice, Text, Tooltip } from 'discord-mana';
import { useEffect } from 'react';
import { guildModals } from '@/features/guilds';
import { serverSettingsModals } from '@/features/server-settings/modals';
import { useSortedOverrides } from '@/features/server-settings/pages/integrations/hooks/useSortedOverrides';
import {
  hasOwnAccess,
  MAX_OVERRIDES,
  toOverrideKey,
  type Override,
  type Overrides,
} from '@/features/server-settings/pages/integrations/lib/overrides';
import { explainLockout } from '@/features/server-settings/pages/integrations/lib/explainLockout';
import { client } from '@/shared/lib/client';
import { OverrideRow } from './OverrideRow';
import { SettingsCard } from './SettingsCard';
import styles from './OverrideSections.module.css';

interface OverrideSectionsProps {
  guild: Guild;

  /** What's saved for the whole app. */
  shared: Overrides;

  /** In the modal of one command. */
  command?: GuildCommand;

  /** What's saved for the command. */
  own?: Overrides;

  /** With the changes. */
  overrides: Overrides;

  onChange: (overrides: Overrides) => void;
}

const isForChannel = ({ type }: Override) => type === ApplicationCommandPermissionType.Channel;

/** Zero means nobody, so only administrators can. */
const getNeededPermissions = (command: GuildCommand | undefined) => {
  const needed = command?.default_member_permissions;

  if (needed === null || needed === undefined) {
    return null;
  }

  return needed === '0' ? Permissions.Administrator : BigInt(needed);
};

/** The roles, members and channels that are allowed or not, for an app or one of its commands. */
export const OverrideSections = ({ guild, shared, command, own, overrides, onChange }: OverrideSectionsProps) => {
  const isOfCommand = command !== undefined;
  const sorted = useSortedOverrides(guild, overrides);
  const canChange = hasOwnAccess({ guild, shared, own, command });
  const count = Object.keys(overrides).length;
  const needed = getNeededPermissions(command);

  const unknownUserIds = Object.values(overrides)
    .filter(({ id, type }) => {
      return type === ApplicationCommandPermissionType.User && !client.stores.users.getState().users[id];
    })
    .map(({ id }) => id)
    .join();

  useEffect(() => {
    if (unknownUserIds) {
      client.members.request(guild.id, unknownUserIds.split(','));
    }
  }, [guild.id, unknownUserIds]);

  /** Nobody can take away their own access. */
  const change = (next: Overrides, changed: Override, isRemoved = false) => {
    const isFine = isOfCommand
      ? hasOwnAccess({ guild, shared, own: next, command })
      : hasOwnAccess({ guild, shared: next });

    if (isFine) {
      onChange(next);
    } else {
      explainLockout(guild, changed, isRemoved);
    }
  };

  const add = (added: Override[]) => {
    const next = { ...overrides, ...Object.fromEntries(added.map((override) => [toOverrideKey(override), override])) };

    if (added[0]) {
      change(next, added[0]);
    }
  };

  const remove = (override: Override) => {
    const { [toOverrideKey(override)]: _removed, ...rest } = overrides;

    change(rest, override, true);
  };

  const toggle = (override: Override, permission: boolean) => {
    change({ ...overrides, [toOverrideKey(override)]: { ...override, permission } }, override);
  };

  const getDisabledReason = () => {
    if (!canChange) {
      return intl.string(
        isOfCommand
          ? t.INTEGRATIONS_APPLICATION_PERMISSIONS_LOCKED_COMMAND
          : t.INTEGRATIONS_APPLICATION_PERMISSIONS_LOCKED_APPLICATION,
      );
    }

    return count >= MAX_OVERRIDES ? intl.string(t.INTEGRATIONS_APPLICATION_PERMISSIONS_MAX) : undefined;
  };

  const disabledReason = getDisabledReason();

  const openPicker = (isForChannels: boolean) => {
    void serverSettingsModals.addOverrides.open({ guild, isForChannels, overrides, onAdd: add });
  };

  const sections = [
    {
      key: 'people',
      title: isOfCommand
        ? t.INTEGRATIONS_APPLICATION_COMMAND_OVERRIDE_SECTION_ROLE_MEMBER_HEADER
        : t.INTEGRATIONS_APPLICATION_COMMAND_ROLE_MEMBER_ADD,
      buttonText: t.INTEGRATIONS_APPLICATION_COMMAND_ROLE_MEMBER_ADD_BUTTON,
      emptyText: t.INTEGRATIONS_APPLICATION_COMMAND_OVERRIDE_SECTION_ROLE_MEMBER_NO_ENTRIES,
      entries: sorted.filter((override) => !isForChannel(override)),
      onAdd: () => openPicker(false),
    },

    {
      key: 'channels',
      title: isOfCommand ? t.INTEGRATIONS_APPLICATION_COMMAND_OVERRIDE_SECTION_CHANNEL_HEADER : t.CHANNELS,
      buttonText: t.INTEGRATIONS_APPLICATION_COMMAND_CHANNEL_ADD_BUTTON,
      emptyText: t.INTEGRATIONS_APPLICATION_COMMAND_OVERRIDE_SECTION_CHANNEL_NO_ENTRIES,
      entries: sorted.filter(isForChannel),
      onAdd: () => openPicker(true),
    },
  ];

  return (
    <>
      {count > MAX_OVERRIDES && (
        <InlineNotice
          type="warning"
          role="status"
          message={intl.format(t.INTEGRATIONS_APPLICATION_PERMISSIONS_NOTICE_TEXT, {
            removeCount: count - MAX_OVERRIDES,
          })}
        />
      )}

      {needed !== null && (
        <div className={styles.needed}>
          <CircleInformationIcon size="sm" color="currentColor" className={styles.neededIcon} />

          <span className={styles.neededText}>
            {intl.format(t.INTEGRATIONS_APPLICATION_COMMAND_DEFAULT_MEMBER_PERMISSIONS_SECTION_DESCRIPTION, {})}
          </span>

          <Button
            variant="secondary"
            size="sm"
            text={intl.string(t.VIEW)}
            onClick={() => void guildModals.requiredPermissions.open({ permissions: String(needed) })}
          />
        </div>
      )}

      {sections.map(({ key, title, buttonText, emptyText, entries, onAdd }) => (
        <SettingsCard
          key={key}
          isInModal={isOfCommand}
          title={intl.string(title)}
          trailing={
            <Tooltip text={disabledReason} shouldShow={disabledReason !== undefined} asContainer>
              <Button
                variant="secondary"
                size="sm"
                text={intl.string(buttonText)}
                disabled={disabledReason !== undefined}
                onClick={onAdd}
              />
            </Tooltip>
          }
        >
          <div className={clsx(styles.list, isOfCommand && styles.isInModal)}>
            {entries.length === 0 && (
              <div className={styles.empty}>
                <Text variant="body-sm/normal" color="text-muted">
                  {intl.string(emptyText)}
                </Text>
              </div>
            )}

            {entries.map((entry) => (
              <OverrideRow
                key={toOverrideKey(entry)}
                guild={guild}
                override={entry}
                isOfCommand={isOfCommand}
                canChange={canChange}
                onToggle={(permission) => toggle(entry, permission)}
                onRemove={() => remove(entry)}
              />
            ))}
          </div>
        </SettingsCard>
      ))}
    </>
  );
};
