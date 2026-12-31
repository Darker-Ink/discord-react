import { ChannelIcon } from '@/shared/components/ChannelIcon';
import type { ChannelSummary } from '@/shared/lib/channels';
import { isHub, type InvitingGuild } from '@/features/invites/lib/inviteText';
import styles from './InviteDestination.module.css';

interface InviteDestinationProps {
  guild: InvitingGuild;
  channel?: ChannelSummary;
}

/** Where people end up, under the modal's title. */
export const InviteDestination = ({ guild, channel }: InviteDestinationProps) => {
  if (isHub(guild)) {
    return 'A student email address is required to join.';
  }

  return (
    channel && (
      <>
        Recipients will land in <ChannelIcon className={styles.icon} channel={channel} size="xs" />
        {channel.name ?? 'No Access'}
      </>
    )
  );
};
