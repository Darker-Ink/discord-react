import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { HeadphonesIcon, Text } from 'discord-mana';
import { useChannelRow } from '@/features/channel-list/hooks/useChannelRow';
import { useUserDrop } from '@/features/channel-list/hooks/useUserDrop';
import type { VoiceUsersItem } from '@/features/channel-list/lib/listItems';
import { CompactVoiceUsers } from './CompactVoiceUsers';
import { DropHighlight } from './DropHighlight';
import { VoiceUser } from './VoiceUser';
import styles from './VoiceUsers.module.css';

interface VoiceUsersProps extends VoiceUsersItem {
  guildId: string;
  height: number;
}

/** In a stage, people who only listen are counted. */
const VoiceUserList = ({ guildId, channel, states, audienceCount, height }: VoiceUsersProps) => {
  const { isOver, dropProps } = useUserDrop(channel);
  const { dragProps, dragClassName } = useChannelRow(channel, { part: 'people' });

  return (
    <li className={clsx(styles.list, dragClassName)} style={{ height }} {...dragProps} {...dropProps}>
      {isOver && <DropHighlight part="people" />}

      {states.map((state) => (
        <VoiceUser key={state.user_id} channel={channel} guildId={guildId} state={state} />
      ))}

      {audienceCount > 0 && (
        <div className={styles.audience}>
          <div className={styles.audienceIcon}>
            <HeadphonesIcon size="xs" color="currentColor" />
          </div>

          <Text variant="body-sm/medium" color="text-muted">
            {intl.formatToPlainString(t.LISTENING_COUNT, { count: audienceCount })}
          </Text>
        </div>
      )}
    </li>
  );
};

/** Who is in a voice channel. */
export const VoiceUsers = (props: VoiceUsersProps) =>
  props.isCompact ? <CompactVoiceUsers {...props} /> : <VoiceUserList {...props} />;
