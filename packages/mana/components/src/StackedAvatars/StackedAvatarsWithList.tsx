import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import clsx from 'clsx';
import { Avatar } from '../Avatar';
import { Clickable } from '../Clickable';
import { Dialog } from '../Dialog';
import { useManaContext } from '../ManaContext';
import { Popout, type PopoutProps } from '../Popout';
import { ScrollerThin } from '../Scroller';
import { Text } from '../Text';
import {
  AvatarList,
  getDisplayName,
  StackedAvatarsOverflowCount,
  type StackedAvatarsProps,
  type StackedAvatarsUser,
} from './StackedAvatars';
import styles from './StackedAvatars.module.css';
import listStyles from './UserList.module.css';

const ROW_AVATAR_SIZE = 24;

export interface StackedAvatarsHandle {
  /** Next to `target`, or to the "+N" when it's left out. */
  openUserList: (target?: HTMLElement) => void;
}

interface UserListItemProps {
  user: StackedAvatarsUser;
  guildId?: string | null;
  renderUserPopout?: (user: StackedAvatarsUser, close: () => void) => ReactNode;
  getUserPopoutProps?: (user: StackedAvatarsUser) => Pick<PopoutProps, 'preload' | 'loadingComponent'>;
}

const UserListItem = ({ user, guildId, renderUserPopout, getUserPopoutProps }: UserListItemProps) => {
  const rowRef = useRef<HTMLDivElement>(null);

  const content = (
    <>
      <Avatar
        size="SIZE_24"
        src={user.getAvatarURL(guildId, ROW_AVATAR_SIZE)}
        aria-label={user.username ?? undefined}
        className={listStyles.avatar}
      />

      <Text variant="body-sm/normal" className={listStyles.name}>
        <span>{getDisplayName(user)}</span>
      </Text>
    </>
  );

  if (!renderUserPopout) {
    return <div className={listStyles.item}>{content}</div>;
  }

  return (
    <Popout
      {...getUserPopoutProps?.(user)}
      targetElementRef={rowRef}
      position="left"
      renderPopout={({ closePopout }) => renderUserPopout(user, closePopout)}
    >
      {(props) => (
        <Clickable {...props} innerRef={rowRef} className={clsx(listStyles.item, listStyles.clickable)}>
          {content}
        </Clickable>
      )}
    </Popout>
  );
};

UserListItem.displayName = 'UserListItem';

export interface StackedAvatarsWithListProps extends Omit<StackedAvatarsProps, 'hideOverflowCount'> {
  ref?: Ref<StackedAvatarsHandle>;

  /** Opens when someone in the list is clicked. */
  renderUserPopout?: UserListItemProps['renderUserPopout'];

  /** For popouts that have to load something first. */
  getUserPopoutProps?: UserListItemProps['getUserPopoutProps'];
}

/** `StackedAvatars` whose "+N" shows everyone. */
export const StackedAvatarsWithList = ({
  ref,
  users,
  maxUsers,
  guildId,
  channelId,
  size,
  className,
  overflowCountClassName,
  overflowCountColor = 'currentColor',
  renderUserPopout,
  getUserPopoutProps,
  ...labels
}: StackedAvatarsWithListProps) => {
  const { i18n } = useManaContext();
  const overflowRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const hasOverflow = users.length > maxUsers;
  const overflow = users.length - maxUsers + 1;

  const openUserList = (target?: HTMLElement) => {
    targetRef.current = target ?? overflowRef.current;
    setIsOpen(true);
  };

  useImperativeHandle(ref, () => ({ openUserList }), []);

  if (users.length === 0) {
    return null;
  }

  return (
    <>
      <div role="group" className={clsx(className, styles.avatars)} {...labels}>
        <AvatarList
          users={users}
          maxUsers={maxUsers}
          guildId={guildId}
          channelId={channelId}
          size={size}
          shouldShowOverflowCount={hasOverflow}
          disableUsernameTooltip={false}
        />

        {hasOverflow && (
          <Clickable
            innerRef={overflowRef}
            className={styles.button}
            aria-expanded={isOpen}
            aria-label={i18n.VIEW_ALL_COUNT(overflow)}
            onClick={() => openUserList()}
          >
            <StackedAvatarsOverflowCount
              count={overflow}
              size={size}
              color={overflowCountColor}
              className={overflowCountClassName}
            />
          </Clickable>
        )}
      </div>

      {isOpen && (
        <Popout
          shouldShow
          targetElementRef={targetRef}
          position="bottom"
          onRequestClose={() => setIsOpen(false)}
          renderPopout={() => (
            <Dialog className={styles.popoutWrapper} {...labels}>
              <ScrollerThin className={styles.scroller}>
                {users.map((user) => (
                  <UserListItem
                    key={user.id}
                    user={user}
                    guildId={guildId}
                    renderUserPopout={renderUserPopout}
                    getUserPopoutProps={getUserPopoutProps}
                  />
                ))}
              </ScrollerThin>
            </Dialog>
          )}
        >
          {() => null}
        </Popout>
      )}
    </>
  );
};

StackedAvatarsWithList.displayName = 'StackedAvatarsWithList';
