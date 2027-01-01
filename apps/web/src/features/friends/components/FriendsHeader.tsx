import { intl, t } from '@discord-react/intl';
import { ChatPlusIcon, FriendsIcon, HeaderBar } from 'discord-mana';
import { openNewMessage } from '@/features/dms';
import { useFriendsTabs } from '@/features/friends/hooks/useFriendsTabs';
import { setFriendsTab, useFriendsTab } from '@/features/friends/lib/friendsTab';
import { PillTabs } from '@/shared/components/PillTabs';
import styles from './FriendsHeader.module.css';

interface FriendsHeaderProps {
  titleId: string;
  panelId: string;
}

export const FriendsHeader = ({ titleId, panelId }: FriendsHeaderProps) => (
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

    <PillTabs
      panelId={panelId}
      label={intl.string(t.FRIENDS)}
      tabs={useFriendsTabs()}
      selectedId={useFriendsTab()}
      onSelect={setFriendsTab}
    />
  </HeaderBar>
);
