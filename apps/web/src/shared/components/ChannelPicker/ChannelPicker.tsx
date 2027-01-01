import { createElement, useMemo } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import { SearchableSelect, type IconSize, type SearchableSelectProps } from 'discord-mana';
import { getChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';

type SelectProps = Omit<
  SearchableSelectProps,
  'options' | 'formatOption' | 'selectionMode' | 'value' | 'onSelectionChange'
>;

interface CommonProps extends SelectProps {
  /** In the order to show them. Categories in here only give the others their category's name. */
  channels: ChannelSummary[];

  rulesChannelId?: string | null;

  /** Of the icons in the list. */
  iconSize?: IconSize;
}

interface SingleProps extends CommonProps {
  multiple?: false;
  value: string | null;
  onChange: (channelId: string) => void;
}

interface MultipleProps extends CommonProps {
  multiple: true;
  value: string[];
  onChange: (channelIds: string[]) => void;
}

export type ChannelPickerProps = SingleProps | MultipleProps;

const getLeadingIcon = (channel: ChannelSummary, rulesChannelId?: string | null, size?: IconSize) => {
  const Icon = getChannelIcon(channel, rulesChannelId);

  return size ? createElement(Icon, { size, color: 'currentColor' }) : Icon;
};

const createOptions = (channels: ChannelSummary[], rulesChannelId?: string | null, iconSize?: IconSize) => {
  const categories = new Map(
    channels.filter(({ type }) => type === ChannelType.GuildCategory).map(({ id, name }) => [id, name ?? undefined]),
  );

  return channels
    .filter(({ type }) => type !== ChannelType.GuildCategory)
    .map((channel) => ({
      id: channel.id,
      value: channel.id,
      label: channel.name ?? '',
      leading: getLeadingIcon(channel, rulesChannelId, iconSize),
      trailing: channel.parent_id ? categories.get(channel.parent_id) : undefined,
    }));
};

/** Selects one channel, or several with `multiple`, from the ones passed in. */
export const ChannelPicker = ({
  channels,
  rulesChannelId,
  iconSize,
  multiple,
  value,
  onChange,
  placeholder = 'Select a channel',
  ...props
}: ChannelPickerProps) => {
  const options = useMemo(
    () => createOptions(channels, rulesChannelId, iconSize),
    [channels, rulesChannelId, iconSize],
  );

  return (
    <SearchableSelect
      {...props}
      {...(multiple
        ? { selectionMode: 'multiple', value, onSelectionChange: onChange as (ids: unknown[]) => void }
        : {
            selectionMode: 'single',
            value,

            onSelectionChange: (id: unknown) => {
              if (typeof id === 'string') {
                onChange(id);
              }
            },
          })}
      options={options}
      placeholder={placeholder}
    />
  );
};
