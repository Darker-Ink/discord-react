import { intl, t } from '@discord-react/intl';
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
    return intl.string(t.HUB_INVITE_SUBHEADER);
  }

  return (
    channel && (
      <>
        {intl.format(t.INVITE_DESTINATION_CHANNEL, {
          channelName: channel.name ?? intl.string(t.NO_ACCESS),

          channelNameHook: (name, key) => (
            <span key={key}>
              <ChannelIcon className={styles.icon} channel={channel} size="xs" />
              {name}
            </span>
          ),
        })}
      </>
    )
  );
};
