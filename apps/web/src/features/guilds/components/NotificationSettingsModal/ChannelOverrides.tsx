import { intl, t } from '@discord-react/intl';
import { useMemo, useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { SearchableSelect, Stack, Text } from 'discord-mana';
import type { NotificationSettingsState } from '@/features/guilds/hooks/useNotificationSettings';
import {
  createOverrideRemoval,
  getChannelOverride,
  hasOverride,
  type NotificationLevel,
} from '@/features/guilds/lib/notificationSettings';
import { getChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import { pluralize } from '@/shared/lib/pluralize';
import { ChannelOverrideRow } from './ChannelOverrideRow';
import styles from './ChannelOverrides.module.css';
import { OverrideTableHeader } from './OverrideTableHeader';

const HINT = 'Add a channel to override its default notification settings';
const PLACEHOLDER = 'Select a channel or category…';

const LEVELS: NotificationLevel[] = ['all', 'mentions', 'nothing'];
const LEVELS_WITH_UNREADS: NotificationLevel[] = ['all', 'mentionsAndUnreads', 'mentions'];

interface ChannelOverridesProps extends NotificationSettingsState {
  channels: ChannelSummary[];
  hasUnreadSettings: boolean;
}

export const ChannelOverrides = ({ channels, hasUnreadSettings, ...state }: ChannelOverridesProps) => {
  const { settings, updateChannel } = state;
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const levels = hasUnreadSettings ? LEVELS_WITH_UNREADS : LEVELS;

  const getDetails = (channel: ChannelSummary) => {
    if (channel.type === ChannelType.GuildCategory) {
      return pluralize(channels.filter(({ parent_id }) => parent_id === channel.id).length, 'channel');
    }

    const category = channels.find(({ id }) => id === channel.parent_id);

    return category ? `in ${category.name}` : 'No Category';
  };

  const options = useMemo(() => {
    const parentIds = new Set(channels.map(({ parent_id }) => parent_id));

    return channels
      .filter(({ id, type }) => type !== ChannelType.GuildCategory || parentIds.has(id))
      .map((channel) => ({
        id: channel.id,
        value: channel.id,
        label: channel.name ?? '',
        leading: getChannelIcon(channel),
        trailing: channels.find(({ id }) => id === channel.parent_id)?.name ?? undefined,
      }));
  }, [channels]);

  const overridden = channels.filter(({ id }) => {
    return addedIds.includes(id) || hasOverride(getChannelOverride(settings, id));
  });

  const remove = (channelId: string) => {
    setAddedIds(addedIds.filter((id) => id !== channelId));
    updateChannel(channelId, createOverrideRemoval(getChannelOverride(settings, channelId), hasUnreadSettings));
  };

  return (
    <Stack gap={30}>
      <SearchableSelect
        label={PLACEHOLDER}
        description={HINT}
        placeholder={PLACEHOLDER}
        selectionMode="single"
        options={options}
        value={null}
        onSelectionChange={(id: unknown) => typeof id === 'string' && setAddedIds([...addedIds, id])}
      />

      <div role="table" aria-label={intl.string(t.NOTIFICATION_OVERRIDES)}>
        <OverrideTableHeader levels={levels} />

        {overridden.map((channel) => (
          <ChannelOverrideRow
            key={channel.id}
            {...state}
            channel={channel}
            details={getDetails(channel)}
            levels={levels}
            hasUnreadSettings={hasUnreadSettings}
            isNew={channel.id === addedIds.at(-1)}
            onRemove={() => remove(channel.id)}
          />
        ))}

        {overridden.length === 0 && (
          <div className={styles.empty} role="row">
            <Text className={styles.hint} role="cell" variant="body-sm/semibold">
              {HINT}
            </Text>
          </div>
        )}
      </div>
    </Stack>
  );
};
