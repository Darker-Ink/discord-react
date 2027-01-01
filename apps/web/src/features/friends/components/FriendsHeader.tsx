import { intl, t } from '@discord-react/intl';
import { ChatPlusIcon, FriendsIcon, HeaderBar } from 'discord-mana';
import { openNewMessage } from '@/features/dms';
import styles from './FriendsHeader.module.css';
import { FriendsTabs } from './FriendsTabs';

export const FriendsHeader = ({ titleId }: { titleId: string }) => (
  <HeaderBar
    role="navigation"
    aria-labelledby={titleId}
    scrollable
    keepToastsBelow
    toolbar={
      <div className={styles.toolbar}>
        <HeaderBar.Icon
          icon={ChatPlusIcon}
          tooltip={intl.string(t.NEW_GROUP_DM)}
          onClick={() => void openNewMessage()}
        />
      </div>
    }
  >
    <HeaderBar.Icon icon={FriendsIcon} aria-hidden />
    <HeaderBar.Title id={titleId}>{intl.string(t.FRIENDS)}</HeaderBar.Title>
    <HeaderBar.Divider />
    <FriendsTabs />
  </HeaderBar>
);
