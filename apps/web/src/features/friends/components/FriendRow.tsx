import { intl, t } from '@discord/i18n';
import { ChatIcon, getPresenceStatus, MoreVerticalIcon } from 'discord-mana';
import { openConversation } from '@/features/dms';
import { type Person } from '@/features/friends/lib/people';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { usePresence } from '@/shared/hooks/usePresence';
import { getDisplayName, isProvisional } from '@/shared/lib/names';
import { getPlainStatus } from '@/shared/lib/getPlainStatus';
import { FriendMenu } from './FriendMenu';
import styles from './FriendRow.module.css';
import { PersonAction } from './PersonAction';
import { PersonInfo } from './PersonInfo';
import { PeopleListRow } from './PeopleListRow';
import { PersonStatus } from './PersonStatus';

/** A friend, with what they're doing. */
export const FriendRow = ({ person }: { person: Person }) => {
  const { user, relationship, game } = person;
  const presence = usePresence(user.id);
  const { isMobileOnline } = getPresenceStatus(presence);
  const name = relationship?.nickname ?? getDisplayName(user);

  const message = intl.string(t.SEND_DM);
  const more = intl.string(t.MORE);
  const openDM = () => void openConversation(user.id);

  const { openContextMenu: openMenu, contextMenu: menu } = useContextMenu((props) => (
    <FriendMenu {...props} person={person} />
  ));

  return (
    <>
      <PeopleListRow
        person={person}
        label={intl.formatToPlainString(t.FRIENDS_ROW_ACCESSIBILITY_LABEL_OPEN_DM, { name })}
        isActive={menu !== null}
        onClick={openDM}
      >
        {(isHighlighted) => (
          <>
            <PersonInfo
              user={user}
              status={getPlainStatus(presence)}
              isMobile={isMobileOnline}
              isHighlighted={isHighlighted}
              hasUsername={!game && !isProvisional(user)}
            >
              {relationship?.user_ignored ? (
                <div className={styles.ignored}>{intl.string(t.IGNORED)}</div>
              ) : (
                <PersonStatus user={user} isHighlighted={isHighlighted} />
              )}
            </PersonInfo>

            <div className={styles.actions}>
              <PersonAction
                icon={ChatIcon}
                tooltip={message}
                label={intl.formatToPlainString(t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_SEND_MESSAGE, {
                  action: message,
                  name,
                })}
                isHighlighted={isHighlighted}
                onClick={openDM}
              />

              <PersonAction
                icon={MoreVerticalIcon}
                tooltip={more}
                label={intl.formatToPlainString(t.FRIENDS_ROW_ACTION_BUTTON_ACCESSIBILITY_LABEL_MORE_OPTIONS, {
                  action: more,
                  name,
                })}
                isHighlighted={isHighlighted}
                onClick={openMenu}
              />
            </div>
          </>
        )}
      </PeopleListRow>

      {menu}
    </>
  );
};
