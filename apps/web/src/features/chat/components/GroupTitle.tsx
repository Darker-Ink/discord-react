import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Clickable, HiddenVisually, PencilIcon, Text, Tooltip } from 'discord-mana';
import { openEditGroup } from '@/features/dms';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import styles from './GroupTitle.module.css';

export const GroupTitle = ({ channel }: { channel: Channel }) => (
  <>
    <HiddenVisually>{intl.string(t.GROUP_DM)}</HiddenVisually>

    <Tooltip text={intl.string(t.EDIT_GDM)} position="bottom" ariaHidden>
      <Clickable
        className={styles.button}
        aria-label={intl.string(t.EDIT_GDM)}
        onClick={() => void openEditGroup(channel)}
      >
        <div className={styles.avatar}>
          <GroupAvatar channel={channel} size={24} />
        </div>

        <Text variant="body-md/medium" color="text-strong">
          {useChannelName(channel)}
        </Text>

        <PencilIcon className={styles.pencil} size="xs" color="currentColor" />
      </Clickable>
    </Tooltip>
  </>
);
