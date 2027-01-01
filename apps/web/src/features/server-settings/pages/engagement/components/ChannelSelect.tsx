import type { Channel } from '@discord/core';
import { intl, type PlainMessage } from '@discord/i18n';
import type { ChannelType } from 'discord-api-types/v10';
import { Field, Text, type FieldProps } from 'discord-mana';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { InlineSelect } from '@/shared/components/InlineSelect';
import { getChannel, getGuildChannels } from '@/shared/lib/guildData';
import styles from './ChannelSelect.module.css';

const NONE = 'none';

const ChannelOption = ({ name, channel }: { name: string; channel?: Channel }) => {
  const category = getChannel(channel?.parent_id);

  return (
    <div className={styles.option}>
      {channel && <ChannelIcon channel={channel} size="xs" className={styles.icon} />}

      <Text variant="body-md/normal" color="none" className={styles.name}>
        {name}
      </Text>

      {category && (
        <Text variant="body-xs/semibold" color="none" className={styles.category}>
          {category.name}
        </Text>
      )}
    </div>
  );
};

interface ChannelSelectProps extends Pick<FieldProps, 'description' | 'layout'> {
  label: string;
  guildId: string;

  /** Only channels of this type can be picked. */
  type: ChannelType;

  noneLabel: PlainMessage;
  value: string | null;
  disabled: boolean;
  onChange: (channelId: string | null) => void;
}

/** One of the server's channels, or none. */
export const ChannelSelect = ({
  label,
  description,
  layout,
  guildId,
  type,
  noneLabel,
  value,
  disabled,
  onChange,
}: ChannelSelectProps) => {
  const channels = getGuildChannels(guildId).filter((channel) => channel.type === type);

  const options = [
    { value: NONE, label: <ChannelOption name={intl.string(noneLabel)} /> },

    ...channels.map((channel) => ({
      value: channel.id,
      label: <ChannelOption name={channel.name ?? ''} channel={channel} />,
    })),
  ];

  return (
    <Field label={label} description={description} layout={layout}>
      <InlineSelect
        isFilled
        className={styles.select}
        aria-label={label}
        options={options}
        value={value ?? NONE}
        disabled={disabled}
        onChange={(next) => onChange(next === NONE ? null : next)}
      />
    </Field>
  );
};
