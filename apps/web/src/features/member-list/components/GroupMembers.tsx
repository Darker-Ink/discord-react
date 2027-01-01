import type { Channel, User } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import {
  AdvancedScrollerThin,
  Button,
  GroupPlusIcon,
  Heading,
  ListNavigatorProvider,
  type AdvancedScrollerHandle,
} from 'discord-mana';
import { openAddPeople } from '@/features/dms';
import { useMemberNavigator } from '@/features/member-list/hooks/useMemberNavigator';
import { useRecipients } from '@/shared/hooks/useRecipients';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import styles from './MemberList.module.css';
import { MemberRow } from './MemberRow';

const MAX_PEOPLE = 10;

const isLoaded = (user: User | null | undefined): user is User => Boolean(user);

const byUsername = (a: User, b: User) => a.username.localeCompare(b.username);

/** Everyone in a group DM. */
export const GroupMembers = ({ channel }: { channel: Channel }) => {
  const people = [useCurrentUser(), ...useRecipients(channel)].filter(isLoaded).sort(byUsername);

  const { navigator, scrollerProps } = useMemberNavigator<AdvancedScrollerHandle>(channel.id, true);

  return (
    <ListNavigatorProvider navigator={navigator}>
      <AdvancedScrollerThin {...scrollerProps} aria-label={intl.string(t.MEMBERS)} className={styles.scroller} fade>
        <Heading variant="body-sm/medium" color="channels-default" className={styles.header}>
          {intl.string(t.MEMBERS)}—{people.length}
        </Heading>

        {people.map(({ id }, index) => (
          <MemberRow
            key={id}
            userId={id}
            channelId={channel.id}
            guildId={null}
            isOwner={id === channel.owner_id}
            index={index}
          />
        ))}

        {people.length < MAX_PEOPLE && (
          <div className={styles.invite}>
            <Button
              variant="secondary"
              fullWidth
              icon={GroupPlusIcon}
              text={intl.string(t.INVITE_TO_GROUP_DM)}
              onClick={() => void openAddPeople(channel)}
            />
          </div>
        )}
      </AdvancedScrollerThin>
    </ListNavigatorProvider>
  );
};
