import type { Channel } from '@discord/core';
import { Text } from 'discord-mana';
import { overviewDraft } from '@/features/channel-settings/pages/overview/lib/overviewValues';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { useGuild } from '@/shared/hooks/useEntities';
import styles from './ChannelTitle.module.css';

interface ChannelTitleProps {
  channel: Channel;
  parent: Channel | undefined;
}

/** Above the pages. It shows what's changed on the overview right away. */
export const ChannelTitle = ({ channel, parent }: ChannelTitleProps) => {
  const {
    name = channel.name,
    type = channel.type,
    nsfw = channel.nsfw,
    flags = channel.flags,
  } = overviewDraft.useState().changes;

  const guild = useGuild(channel.guild_id);

  return (
    <div className={styles.title}>
      <ChannelIcon
        channel={{ ...channel, type, nsfw, flags }}
        rulesChannelId={guild?.rules_channel_id}
        size="xxs"
        className={styles.icon}
      />

      <Text tag="span" variant="body-sm/medium" color="none" lineClamp={1}>
        {name}
      </Text>

      {parent && (
        <Text tag="span" variant="body-xs/semibold" color="text-default" lineClamp={1} className={styles.parent}>
          {parent.name}
        </Text>
      )}
    </div>
  );
};
