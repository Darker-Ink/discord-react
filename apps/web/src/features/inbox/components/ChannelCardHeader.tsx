import { ChannelType, isPrivateChannel, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { tokens } from 'discord-mana';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useChannel, useGuild } from '@/shared/hooks/useEntities';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { CardHeader, type CardHeaderProps } from './CardHeader';
import styles from './ChannelCardHeader.module.css';
import { ChannelPicture } from './ChannelPicture';
import { RecipientStatus } from './RecipientStatus';

interface ChannelCardHeaderProps extends Omit<CardHeaderProps, 'picture' | 'icon' | 'name' | 'subtitle'> {
  channel: Channel;
}

/** The server and category that a channel is in. */
const usePlace = (channel: Channel) => {
  const guild = useGuild(channel.guild_id);
  const parent = useChannel(channel.parent_id);

  return [guild?.name, parent?.name].filter(Boolean).join(' › ');
};

/** What's under the name: the place of a channel, or what the other one in a DM is doing. */
const useSubtitle = (channel: Channel) => {
  const place = usePlace(channel);

  switch (channel.type) {
    case ChannelType.DM:
      return <RecipientStatus channel={channel} />;

    case ChannelType.GroupDM:
      return intl.formatToPlainString(t.MEMBERS_HEADER, { members: (channel.recipient_ids?.length ?? 0) + 1 });

    default:
      return place;
  }
};

/** The top of a card with messages of one channel. A click goes there. */
export const ChannelCardHeader = ({ channel, ...props }: ChannelCardHeaderProps) => {
  const rulesChannelId = useGuild(channel.guild_id)?.rules_channel_id;
  const subtitle = useSubtitle(channel);

  return (
    <CardHeader
      {...props}
      picture={<ChannelPicture channel={channel} />}
      icon={
        !isPrivateChannel(channel) && (
          <ChannelIcon
            className={styles.icon}
            channel={channel}
            rulesChannelId={rulesChannelId}
            size="xxs"
            color={tokens.colors.INTERACTIVE_ICON_DEFAULT}
          />
        )
      }
      name={useChannelName(channel)}
      subtitle={channel.type === ChannelType.GroupDM ? <>{subtitle}</> : subtitle}
    />
  );
};
