import type { Channel, Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, Divider, Heading, ScrollerAuto, Text } from 'discord-mana';
import { useId, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import {
  findChannels,
  findRoles,
  isInCategory,
  listExemptableChannels,
  listExemptableRoles,
} from '@/features/server-settings/pages/automod/lib/exemptions';
import { changeRule } from '@/features/server-settings/pages/automod/lib/ruleEditor';
import type { AutoModRule } from '@/features/server-settings/pages/automod/lib/ruleTypes';
import { TagSearchField } from '@/shared/components/TagSearchField';
import { useChannelGroups } from '@/shared/hooks/useChannelGroups';
import { ChannelLabel, RoleLabel } from './ExemptionLabel';
import styles from './ExemptionPicker.module.css';

interface ExemptionPickerProps {
  rule: AutoModRule;

  /** For rules that aren't about messages. */
  hasOnlyRoles?: boolean;
}

interface ResultRowProps {
  onPick: () => void;
  children: ReactNode;
}

const ResultRow = ({ onPick, children }: ResultRowProps) => (
  <Clickable className={styles.row} onClick={onPick}>
    {children}
  </Clickable>
);

const Title = ({ children }: { children: string }) => (
  <Heading className={styles.title} variant="heading-xs/semibold">
    {children}
  </Heading>
);

/** Who and where a rule doesn't apply. */
export const ExemptionPicker = ({ rule, hasOnlyRoles = false }: ExemptionPickerProps) => {
  const guild = useOpenGuild();
  const groups = useChannelGroups(guild.id);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const { exempt_channels: channelIds, exempt_roles: roleIds } = rule;

  const channels = hasOnlyRoles ? [] : listExemptableChannels(groups);
  const roles = listExemptableRoles(guild);

  const pickedChannels = channels.filter(({ id }) => channelIds.includes(id));
  const pickedRoles = roles.filter(({ id }) => roleIds.includes(id));

  const search = query.trim();
  const foundChannels = findChannels(channels, search).filter((channel) => !pickedChannels.includes(channel));
  const foundRoles = findRoles(roles, search).filter((role) => !pickedRoles.includes(role));

  const change = (changes: Partial<AutoModRule>) => {
    changeRule(changes);
    setQuery('');
    setIsOpen(false);
  };

  const pickChannel = ({ id }: Channel) => change({ exempt_channels: [...channelIds, id] });
  const pickRole = ({ id }: Role) => change({ exempt_roles: [...roleIds, id] });

  const remove = (removedId: string) => {
    change({
      exempt_channels: channelIds.filter((id) => id !== removedId),
      exempt_roles: roleIds.filter((id) => id !== removedId),
    });
  };

  const tags = [
    ...pickedChannels.map((channel) => ({
      id: channel.id,
      label: channel.name ?? '',
      content: <ChannelLabel channel={channel} className={styles.picked} />,
    })),

    ...pickedRoles.map((role) => ({
      id: role.id,
      label: role.name,
      content: <RoleLabel role={role} className={styles.picked} />,
    })),
  ];

  const handleKeyDown = (event: KeyboardEvent) => {
    const lastTag = tags.at(-1);

    if (event.key === 'Backspace' && query === '' && lastTag) {
      event.preventDefault();
      remove(lastTag.id);
    } else if (event.key === 'Escape' && isOpen) {
      event.stopPropagation();
      setQuery('');
      setIsOpen(false);
    }
  };

  const handleBlur = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  };

  return (
    <div>
      <div className={styles.picker} onBlur={handleBlur}>
        <TagSearchField
          query={query}
          onQueryChange={setQuery}
          tags={tags}
          onRemoveTag={remove}
          keepsPlaceholder
          placeholder={intl.string(
            hasOnlyRoles
              ? t.GUILD_AUTOMOD_EXEMPTION_SEARCH_ROLE_PLACEHOLDER
              : t.GUILD_AUTOMOD_EXEMPTION_SEARCH_PLACEHOLDER,
          )}
          aria-controls={listId}
          aria-expanded={isOpen}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />

        {isOpen && (
          <div className={styles.results} tabIndex={-1}>
            <ScrollerAuto className={styles.scroller} id={listId} role="listbox">
              {foundChannels.length > 0 && <Title>{intl.string(t.CHANNELS)}</Title>}

              {foundChannels.map((channel) => (
                <ResultRow key={channel.id} onPick={() => pickChannel(channel)}>
                  <ChannelLabel
                    channel={channel}
                    className={clsx(styles.found, isInCategory(channel) && styles.nested)}
                  />
                </ResultRow>
              ))}

              {foundChannels.length > 0 && foundRoles.length > 0 && <Divider className={styles.divider} />}
              {foundRoles.length > 0 && <Title>{intl.string(t.ROLES)}</Title>}

              {foundRoles.map((role) => (
                <ResultRow key={role.id} onPick={() => pickRole(role)}>
                  <RoleLabel role={role} className={styles.found} />
                </ResultRow>
              ))}
            </ScrollerAuto>
          </div>
        )}
      </div>

      <Text className={styles.hint} variant="body-xs/normal" color="text-default">
        {intl.string(t.GUILD_AUTOMOD_EXEMPTION_HINT)}
      </Text>
    </div>
  );
};
