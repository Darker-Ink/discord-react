import { useState, type ComponentType, type ReactNode, type Ref } from 'react';
import clsx from 'clsx';
import {
  Clickable,
  Spinner,
  SpinnerTypes,
  Tooltip,
  type TooltipAlign,
  type TooltipPosition,
} from '@discord-mana/components';
import { MoreHorizontalIcon, UserPlusIcon, type IconProps } from '@discord-mana/icons';
import {
  FRIEND_ICONS,
  FriendMenu,
  isFriendRelationship,
  ProfileOverflowMenu,
  useFriendLabel,
  type FriendRelationshipType,
  type ProfileOverflowMenuProps,
} from './ProfileMenus';
import { RelationshipTypes, type APIProfileUser, type RelationshipType } from './types';
import { useUserProfileActions } from './UserProfileActions';
import { useUserProfileI18n } from './userProfileI18n';
import styles from './HeaderButtons.module.css';

export interface BannerButtonProps {
  icon: ComponentType<IconProps<'color'>>;
  tooltipText: string;
  tooltipPosition?: TooltipPosition;
  tooltipAlign?: TooltipAlign;
  'aria-label'?: string;
  'aria-expanded'?: boolean;
  onClick?: () => void;
  buttonRef?: Ref<HTMLElement>;
  disabled?: boolean;
  loading?: boolean;
}

/** A round button over the profile banner (Add Friend, More). */
export const BannerButton = ({
  icon: Icon,
  tooltipText,
  tooltipPosition,
  tooltipAlign,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded,
  onClick,
  buttonRef,
  disabled = false,
  loading = false,
}: BannerButtonProps) => {
  const label = ariaLabel ?? tooltipText;
  return (
    <Tooltip
      asContainer
      text={tooltipText}
      position={tooltipPosition}
      align={tooltipAlign}
      ariaHidden={label === tooltipText}
    >
      <Clickable
        innerRef={buttonRef}
        className={clsx(styles.bannerButton, disabled && styles.disabled)}
        onClick={disabled ? undefined : onClick}
        aria-label={label}
        aria-disabled={disabled}
        aria-busy={loading}
        aria-expanded={ariaExpanded}
      >
        {loading ? (
          <Spinner className={styles.spinner} itemClassName={styles.spinnerInner} type={SpinnerTypes.SPINNING_CIRCLE} />
        ) : (
          <Icon size="xs" color="currentColor" />
        )}
      </Clickable>
    </Tooltip>
  );
};

BannerButton.displayName = 'BannerButton';

/** The header's button row, at the banner's top end. */
export const UserProfileHeaderButtons = ({ children }: { children?: ReactNode }) => (
  <div className={styles.wrapper}>{children}</div>
);

UserProfileHeaderButtons.displayName = 'UserProfileHeaderButtons';

const AddFriendButton = ({ user }: { user: APIProfileUser }) => {
  const i18n = useUserProfileI18n();
  const { onAddFriend } = useUserProfileActions();
  const [loading, setLoading] = useState(false);
  if (onAddFriend == null) return null;
  return (
    <BannerButton
      icon={UserPlusIcon}
      tooltipText={i18n.ADD_FRIEND}
      loading={loading}
      onClick={async () => {
        setLoading(true);
        try {
          await onAddFriend(user);
        } finally {
          setLoading(false);
        }
      }}
    />
  );
};

AddFriendButton.displayName = 'AddFriendButton';

const FriendButton = ({
  user,
  relationshipType,
}: {
  user: APIProfileUser;
  relationshipType: FriendRelationshipType;
}) => {
  const label = useFriendLabel(relationshipType);

  return (
    <FriendMenu user={user} relationshipType={relationshipType}>
      {(menuProps) => (
        <BannerButton
          icon={FRIEND_ICONS[relationshipType]}
          tooltipText={label}
          tooltipPosition="top"
          disabled={!menuProps}
          {...menuProps}
        />
      )}
    </FriendMenu>
  );
};

FriendButton.displayName = 'FriendButton';

/** Add Friend, or the friend/pending button with its menu; nothing for bots, yourself and blocked users. */
export const UserProfileRelationshipButton = ({
  user,
  isCurrentUser,
  relationshipType,
}: {
  user: APIProfileUser;
  isCurrentUser: boolean;
  relationshipType: RelationshipType | null | undefined;
}) => {
  if (user.bot === true || isCurrentUser || relationshipType === RelationshipTypes.BLOCKED) return null;

  return isFriendRelationship(relationshipType) ? (
    <FriendButton user={user} relationshipType={relationshipType} />
  ) : (
    <AddFriendButton user={user} />
  );
};

UserProfileRelationshipButton.displayName = 'UserProfileRelationshipButton';

/** The More button over the banner. */
export const UserProfileOverflowMenuButton = (props: Omit<ProfileOverflowMenuProps, 'children'>) => {
  const i18n = useUserProfileI18n();

  const menu = (
    <ProfileOverflowMenu {...props}>
      {(menuProps) => (
        <BannerButton icon={MoreHorizontalIcon} tooltipText={i18n.MORE} aria-label={i18n.MORE} {...menuProps} />
      )}
    </ProfileOverflowMenu>
  );

  // Apps have no wrappers around the button.
  if (props.user.bot === true) {
    return menu;
  }

  return (
    <div className={styles.overflowButtonContainer}>
      <div>{menu}</div>
    </div>
  );
};

UserProfileOverflowMenuButton.displayName = 'UserProfileOverflowMenuButton';
