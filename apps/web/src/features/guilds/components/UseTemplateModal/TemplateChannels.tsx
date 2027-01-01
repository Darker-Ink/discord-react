import { ChannelType, type APITemplateSerializedSourceGuild } from 'discord-api-types/v10';
import { clsx } from 'clsx';
import { ChevronSmallDownIcon, Text } from 'discord-mana';
import { getChannelTypeIcon } from '@/shared/components/ChannelIcon';
import styles from './TemplateChannels.module.css';

type TemplateChannel = NonNullable<APITemplateSerializedSourceGuild['channels']>[number];

/** The ids only count up. A channel comes right behind its category. */
const getOrder = ({ id, parent_id: parentId }: TemplateChannel) => {
  return parentId ? Number(parentId) * 10_000 + Number(id) : Number(id) * 10_000;
};

export const TemplateChannels = ({ channels }: { channels: TemplateChannel[] }) => (
  <div className={styles.channels}>
    {channels
      .toSorted((a, b) => getOrder(a) - getOrder(b))
      .map(({ id, type, name }) => {
        const isCategory = type === ChannelType.GuildCategory;
        const Icon = isCategory ? ChevronSmallDownIcon : getChannelTypeIcon(type ?? ChannelType.GuildText);

        return (
          <div key={id} className={clsx(styles.channel, isCategory && styles.category)}>
            <Icon color={isCategory ? 'currentColor' : undefined} className={styles.icon} />

            <Text variant="body-sm/normal" className={styles.name}>
              {name}
            </Text>
          </div>
        );
      })}
  </div>
);
