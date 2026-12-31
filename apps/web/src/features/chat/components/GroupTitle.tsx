import type { Channel } from '@discord-react/core';
import { HeaderBar, HiddenVisually } from 'discord-mana';
import { GroupAvatar } from '@/shared/components/GroupAvatar';
import { useChannelName } from '@/shared/hooks/useChannelName';
import styles from './GroupTitle.module.css';

export const GroupTitle = ({ channel }: { channel: Channel }) => (
  <>
    <HiddenVisually>Group DM</HiddenVisually>

    <div className={styles.avatar} aria-hidden>
      <GroupAvatar channel={channel} size={24} />
    </div>

    <HeaderBar.Title>{useChannelName(channel)}</HeaderBar.Title>
  </>
);
