import { getGuildAcronym, getGuildIconURL, Mask, MaskIDs } from 'discord-mana';
import type { ChannelDestination, Destination, UserDestination } from '@/features/message-modals/lib/destinations';
import { ChannelIcon } from '@/shared/components/ChannelIcon';
import { GroupPicture } from '@/shared/components/GroupAvatar';
import { UserAvatar } from '@/shared/components/UserAvatar';
import { useVisibleUser } from '@/shared/hooks/useVisibleUser';
import styles from './DestinationIcon.module.css';

const GUILD_SIZE = 24;

/** By the number of letters. */
const ACRONYM_SIZES = [13, 13, 11];
const LONG_ACRONYM_SIZE = 10;

const UserIcon = ({ user, status }: UserDestination) => <UserAvatar user={useVisibleUser(user)} status={status} />;

const GuildPicture = ({ guild }: { guild: NonNullable<ChannelDestination['guild']> }) => {
  const icon = getGuildIconURL({ ...guild, size: GUILD_SIZE * 2 });

  if (icon) {
    return <img className={styles.guild} src={icon} alt="" width={GUILD_SIZE} height={GUILD_SIZE} />;
  }

  const acronym = getGuildAcronym(guild.name);

  return (
    <div className={styles.acronym} style={{ fontSize: ACRONYM_SIZES[acronym.length] ?? LONG_ACRONYM_SIZE }}>
      {acronym}
    </div>
  );
};

const ChannelDestinationIcon = ({ channel, guild }: ChannelDestination) => (
  <div className={styles.channel} role="img">
    {guild && (
      <Mask mask={MaskIDs.GUILD_ICON_WITH_CHANNEL_TYPE} width={GUILD_SIZE} height={GUILD_SIZE}>
        <GuildPicture guild={guild} />
      </Mask>
    )}

    <ChannelIcon className={styles.type} channel={channel} size="custom" width={12} height={12} />
  </div>
);

export const DestinationIcon = ({ destination }: { destination: Destination }) => {
  switch (destination.type) {
    case 'user':
      return <UserIcon {...destination} />;

    case 'group':
      return <GroupPicture group={destination.channel} people={destination.recipients} />;

    case 'channel':
      return <ChannelDestinationIcon {...destination} />;
  }
};
