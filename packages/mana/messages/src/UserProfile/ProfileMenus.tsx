import { useRef, useState, type ReactNode, type RefObject } from 'react';
import { Menu, MenuGroup, MenuItem, Popout, type PopoutTriggerProps } from '@discord-mana/components';
import { LinkIcon, UserCheckIcon, UserClockIcon } from '@discord-mana/icons';
import { getApplicationInstallURL } from './AddAppButton';
import type { DisplayProfile } from './profile';
import { useProfileAssets } from './resolvers';
import { RelationshipTypes, type APIProfileUser, type RelationshipType } from './types';
import { useUserProfileActions } from './UserProfileActions';
import { isNonUserBot } from './useUserProfileData';
import { useUserProfileI18n } from './userProfileI18n';

const IMAGE_SIZE = 1024;

/** What a button that opens a menu gets. */
export interface MenuButtonProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  onClick?: () => void;
  'aria-expanded'?: boolean;
}

type RenderMenuButton = (props: MenuButtonProps) => ReactNode;

/** Relationships that have a button of their own. */
export type FriendRelationshipType =
  | typeof RelationshipTypes.FRIEND
  | typeof RelationshipTypes.PENDING_INCOMING
  | typeof RelationshipTypes.PENDING_OUTGOING;

export const FRIEND_ICONS = {
  [RelationshipTypes.FRIEND]: UserCheckIcon,
  [RelationshipTypes.PENDING_OUTGOING]: UserClockIcon,
  [RelationshipTypes.PENDING_INCOMING]: UserClockIcon,
} as const;

export const isFriendRelationship = (type: RelationshipType | null | undefined): type is FriendRelationshipType => {
  return type != null && type in FRIEND_ICONS;
};

export const useFriendLabel = (relationshipType: FriendRelationshipType) => {
  const i18n = useUserProfileI18n();

  return {
    [RelationshipTypes.FRIEND]: i18n.FRIEND,
    [RelationshipTypes.PENDING_OUTGOING]: i18n.OUTGOING_FRIEND_REQUEST,
    [RelationshipTypes.PENDING_INCOMING]: i18n.INCOMING_FRIEND_REQUEST,
  }[relationshipType];
};

const getTriggerProps = (props: PopoutTriggerProps) => ({
  onClick: props.onClick as (() => void) | undefined,
  'aria-expanded': props['aria-expanded'],
});

/** The one thing to do about a friend or a request. Outgoing requests have nothing. */
const useFriendMenuItem = (user: APIProfileUser, relationshipType: FriendRelationshipType) => {
  const i18n = useUserProfileI18n();
  const { onRemoveFriend, onAcceptRequest } = useUserProfileActions();

  if (relationshipType === RelationshipTypes.FRIEND && onRemoveFriend) {
    return <MenuItem id="remove-friend" label={i18n.REMOVE_FRIEND} action={() => onRemoveFriend(user)} />;
  }

  if (relationshipType === RelationshipTypes.PENDING_INCOMING && onAcceptRequest) {
    return <MenuItem id="add-friend" label={i18n.ACCEPT_FRIEND_REQUEST} action={() => void onAcceptRequest(user)} />;
  }

  return null;
};

interface FriendMenuProps {
  user: APIProfileUser;
  relationshipType: FriendRelationshipType;

  /** Gets nothing when the menu would be empty. */
  children: (props: MenuButtonProps | null) => ReactNode;
}

/** The menu of the button that says how you know someone. */
export const FriendMenu = ({ user, relationshipType, children }: FriendMenuProps) => {
  const i18n = useUserProfileI18n();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const item = useFriendMenuItem(user, relationshipType);

  if (!item) {
    return children(null);
  }

  return (
    <Popout
      targetElementRef={buttonRef}
      renderPopout={({ closePopout }) => (
        <Menu
          navId="user-profile-friend-request-buttons"
          aria-label={i18n.FRIEND_ACTIONS}
          onClose={closePopout}
          onSelect={undefined}
        >
          {item}
        </Menu>
      )}
    >
      {(props) => children({ buttonRef, ...getTriggerProps(props) })}
    </Popout>
  );
};

FriendMenu.displayName = 'FriendMenu';

/** The servers to invite them to. One that they're invited to can't be picked again. */
const useInviteItem = (user: APIProfileUser) => {
  const i18n = useUserProfileI18n();
  const { invitableGuilds = [], onInviteToServer } = useUserProfileActions();
  const [invitedTo, setInvitedTo] = useState<string[]>([]);

  if (!onInviteToServer || invitableGuilds.length === 0) {
    return null;
  }

  const invite = (guildId: string) => {
    setInvitedTo((ids) => [...ids, guildId]);
    void onInviteToServer(user, guildId);
  };

  return (
    <MenuItem key="invite-to-server" id="invite-to-server" label={i18n.INVITE_TO_SERVER}>
      {invitableGuilds.map(({ id, name }) =>
        invitedTo.includes(id) ? (
          <MenuItem key={id} id={id} label={i18n.INVITE_SENT} disabled />
        ) : (
          <MenuItem key={id} id={id} label={name} action={() => invite(id)} />
        ),
      )}
    </MenuItem>
  );
};

const useCopyItem = (user: APIProfileUser, displayProfile: DisplayProfile | null | undefined) => {
  const i18n = useUserProfileI18n();
  const assets = useProfileAssets();
  const { onCopyUserInfo } = useUserProfileActions();

  if (!onCopyUserInfo) {
    return null;
  }

  const banner = displayProfile?.banner;

  const items = [
    { id: 'copy-user-id', label: i18n.COPY_USER_ID, getText: () => user.id },

    {
      id: 'copy-user-profile-link',
      label: i18n.COPY_PROFILE_LINK,
      getText: () => `https://discord.com/users/${user.id}`,
    },

    user.avatar && {
      id: 'copy-user-avatar-link',
      label: i18n.COPY_AVATAR_LINK,
      getText: () => assets.profileAvatarURL({ user, canAnimate: true, size: IMAGE_SIZE }),
    },

    banner && {
      id: 'copy-user-banner-link',
      label: i18n.COPY_BANNER_LINK,

      getText: () => {
        return assets.bannerURL({
          userId: user.id,
          guildId: displayProfile.isUsingGuildMemberBanner ? displayProfile.guildId : undefined,
          banner,
          canAnimate: true,
          size: IMAGE_SIZE,
        });
      },
    },
  ].filter((item) => item != null && item !== '');

  return (
    <MenuItem key="copy-user-info" id="copy-user-info" label={i18n.COPY_USER_INFO}>
      {items.map(({ id, label, getText }) => (
        <MenuItem key={id} id={id} label={label} action={() => onCopyUserInfo(getText() ?? '')} />
      ))}
    </MenuItem>
  );
};

/** Someone's main profile while their server profile is open, or the other way around. */
export interface UserProfileOtherProfile {
  isMain: boolean;
  /** What they're called on it. */
  name: string;
  onOpen: () => void;
}

export interface ProfileOverflowMenuProps {
  user: APIProfileUser;
  guildId?: string | null;
  isCurrentUser: boolean;
  relationshipType?: RelationshipType | null;
  isIgnored?: boolean;
  displayProfile?: DisplayProfile | null;

  /** Adds View Full Profile. */
  onViewProfile?: () => void;
  /** Adds going to their other profile: the main one, or the one in a server. */
  otherProfile?: UserProfileOtherProfile | null;

  children: RenderMenuButton;
}

/** The More button's menu: sharing, inviting, ignoring, blocking, reporting and copying. */
export const ProfileOverflowMenu = ({
  user,
  guildId = null,
  isCurrentUser,
  relationshipType,
  isIgnored = false,
  displayProfile,
  onViewProfile,
  otherProfile,
  children,
}: ProfileOverflowMenuProps) => {
  const i18n = useUserProfileI18n();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { onShareProfile, onIgnore, onUnignore, onBlock, onUnblock, onReport } = useUserProfileActions();

  // Apps have no server to be invited to, and are reported another way.
  const isApp = user.bot === true;
  const isBlocked = relationshipType === RelationshipTypes.BLOCKED;
  const isSomeoneElse = !isCurrentUser && !isNonUserBot(user);
  const inviteItem = useInviteItem(user);
  const copyItem = useCopyItem(user, displayProfile);
  const application = displayProfile?.application;
  const ignore = isIgnored ? onUnignore : onIgnore;
  const block = isBlocked ? onUnblock : onBlock;

  const groups = [
    [
      onViewProfile && !isCurrentUser && (
        <MenuItem key="view-profile" id="view-profile" label={i18n.VIEW_FULL_PROFILE} action={onViewProfile} />
      ),

      otherProfile && (
        <MenuItem
          key="other-profile"
          id={otherProfile.isMain ? 'view-main-profile' : 'view-server-profile'}
          label={otherProfile.isMain ? i18n.VIEW_MAIN_PROFILE : i18n.VIEW_SERVER_PROFILE}
          subtext={i18n.AKA(otherProfile.name)}
          action={otherProfile.onOpen}
        />
      ),
      onShareProfile && (
        <MenuItem key="share" id="share-profile" label={i18n.SHARE_PROFILE} action={() => onShareProfile(user)} />
      ),

      !isCurrentUser && !isApp && !isBlocked && !isIgnored && inviteItem,
    ],

    [
      ignore && isSomeoneElse && !isBlocked && (
        <MenuItem
          key="ignore"
          id="ignore"
          label={isIgnored ? i18n.UNIGNORE : i18n.IGNORE}
          action={() => ignore(user)}
        />
      ),

      block && isSomeoneElse && (
        <MenuItem
          key="block"
          id="block"
          label={isBlocked ? i18n.UNBLOCK : i18n.BLOCK}
          color={isBlocked ? 'default' : 'danger'}
          action={() => block(user)}
        />
      ),

      onReport && isSomeoneElse && (
        <MenuItem
          key="report"
          id={isApp ? 'report-app' : 'report-user'}
          label={isApp ? i18n.REPORT_APP : i18n.REPORT_USER_PROFILE}
          color="danger"
          action={() => onReport(user, guildId)}
        />
      ),
    ],

    [
      !isApp && copyItem,

      application && (
        <MenuItem
          key="copy-link"
          id="copy-app-link"
          label={i18n.COPY_LINK}
          icon={LinkIcon}
          action={() => void navigator.clipboard.writeText(getApplicationInstallURL(application))}
        />
      ),
    ],
  ].map((items) => items.filter(Boolean));

  if (groups.every((items) => items.length === 0)) {
    return null;
  }

  return (
    <Popout
      targetElementRef={buttonRef}
      renderPopout={({ closePopout }) => (
        <Menu
          navId={isApp ? 'user-bot-profile-overflow-menu' : 'user-profile-overflow-menu'}
          aria-label={i18n.PROFILE_ACTIONS}
          onClose={closePopout}
          onSelect={undefined}
        >
          {groups.map((items, index) => (
            <MenuGroup key={index}>{items}</MenuGroup>
          ))}
        </Menu>
      )}
    >
      {(props) => children({ buttonRef, ...getTriggerProps(props) })}
    </Popout>
  );
};

ProfileOverflowMenu.displayName = 'ProfileOverflowMenu';
