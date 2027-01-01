import type { ReactNode } from 'react';
import clsx from 'clsx';
import { InlineNotice } from 'discord-mana';
import styles from './ChannelErrorNotice.module.css';

interface ChannelErrorNoticeProps {
  /** Under the list of members, which has more space around it. */
  isUnderList?: boolean;

  children: ReactNode;
}

/** Why the channel can't be created, above the buttons. */
export const ChannelErrorNotice = ({ isUnderList = false, children }: ChannelErrorNoticeProps) => (
  <div className={clsx(styles.error, { [styles.underList]: isUnderList })}>
    <InlineNotice type="critical" role="alert" message={children} />
  </div>
);
