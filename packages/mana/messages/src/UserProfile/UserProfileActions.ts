import {
  createContext,
  useContext,
  type ComponentType,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from 'react';
import type { APIResolvedRole } from '../MessageComponents/resolvers';
import type {
  APIActivity,
  APIProfileApplication,
  APIProfileBadge,
  APIProfileGuild,
  APIProfileUser,
  APIProfileWidget,
} from './types';
import type { UserProfileModalTabSection } from './ProfileSections';
import type { UserPopoutMessageInputProps } from './UserPopout';

/** The buttons of a Spotify activity card. */
export type SpotifyButton = 'play' | 'listenAlong';

/** What a Spotify card's album art, track title or artist links to. */
export interface SpotifyLinkTarget {
  type: 'album' | 'track' | 'artist';
  activity: APIActivity;
  user: APIProfileUser;
  /** The artist clicked, in `state` ("Artist A; Artist B"). */
  artistIndex?: number;
}

export interface UserProfileBadgeTooltipProps {
  badge: APIProfileBadge;
  userId: string;
  children: ReactElement;
  shouldShow?: boolean;
}

/** What changes the viewer's own badges, in a popout under them. */
export interface UserProfileBadgeEditor {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  render: (props: { onClose: () => void; returnFocusRef: RefObject<HTMLElement | null> }) => ReactNode;
}

export interface UserProfileRolesProps {
  user: APIProfileUser;
  guild: APIProfileGuild;
  /** In the order they're shown. */
  roles: APIResolvedRole[];
  /** Whether to show only the first lines of them at first. */
  isCollapsible: boolean;
}

/** What a status reaction or reply was made on: the custom status (more surfaces can come later). */
export type UserProfileInteractionSource = 'STATUS';

/**
 * What the profile's buttons and menus do. Every item and button whose action is missing is left out, like the
 * client leaves out what the viewer can't do; e.g. no `onAddFriend` hides the Add Friend button.
 */
export interface UserProfileActions {
  /** Sends a friend request (Add Friend). The button shows a spinner until a returned promise settles. */
  onAddFriend?: (user: APIProfileUser) => void | Promise<unknown>;
  /** Removes a friend or cancels/ignores a request (the friend menu). */
  onRemoveFriend?: (user: APIProfileUser) => void;
  /** Accepts their friend request. */
  onAcceptRequest?: (user: APIProfileUser) => void | Promise<unknown>;
  /** Turns down a friend request (the full profile's Ignore button). */
  onIgnoreRequest?: (user: APIProfileUser) => void;
  onIgnore?: (user: APIProfileUser) => void;
  onUnignore?: (user: APIProfileUser) => void;
  /** Stops asking before the profiles of ignored users are shown. */
  onAlwaysShowIgnored?: () => void;
  alwaysShowsIgnored?: boolean;
  onBlock?: (user: APIProfileUser) => void;
  onUnblock?: (user: APIProfileUser) => void;
  onReport?: (user: APIProfileUser, guildId: string | null) => void;
  /** The servers in the Invite to Server menu. It's left out without any. */
  invitableGuilds?: { id: string; name: string }[];
  onInviteToServer?: (user: APIProfileUser, guildId: string) => void | Promise<unknown>;
  onShareProfile?: (user: APIProfileUser) => void;
  /** Copies the user's id or a link from the Copy User Info menu (the client has it in developer mode). */
  onCopyUserInfo?: (text: string) => void;
  /** The viewer's own profile: Edit Profile in the popout. In a server they pick which of their profiles it is. */
  onEditProfile?: (guildId: string | null) => void;
  /** Opens the avatar in the media viewer (users with an uploaded avatar). */
  onOpenAvatar?: (user: APIProfileUser, avatarURL: string) => void;
  /** Without activity of their own: opens the connections, or the list of games. */
  onConnectAccounts?: () => void;
  onAddGame?: () => void;
  /** Connects an account of the console someone plays on, for viewers without one. */
  onConnectConsole?: (platform: 'xbox' | 'playstation') => void;
  hasConsoleAccount?: (platform: 'xbox' | 'playstation') => boolean;
  /** Opens the note editor; without it the note button opens the full profile at the note. */
  onEditNote?: (user: APIProfileUser) => void;
  /** Saves the note edited in the full profile; without it the note is read-only. */
  onUpdateNote?: (user: APIProfileUser, note: string) => void | Promise<unknown>;
  /** Goes around each badge instead of the usual tooltip, to show more about it. */
  BadgeTooltip?: ComponentType<UserProfileBadgeTooltipProps>;
  /** A click on a person's badge, or on the count of the others. Without it, a badge opens its link. */
  onOpenBadge?: (userId: string, badge?: APIProfileBadge) => void;
  badgeEditor?: UserProfileBadgeEditor;
  /** What the viewer sees on their own profile while they have no custom status. `onClose` closes a popout. */
  EmptyStatus?: ComponentType<{ onClose?: () => void }>;
  /** Edit and clear on the viewer's own custom status; it has no buttons without both. */
  onEditCustomStatus?: () => void;
  onClearCustomStatus?: () => void;
  /** Reacts to or replies to the user's custom status. */
  onReactToStatus?: (user: APIProfileUser, source: UserProfileInteractionSource) => void;
  onReplyToStatus?: (user: APIProfileUser, source: UserProfileInteractionSource) => void;
  /** An app's Add App (or Open App, once it's installed) button. */
  onAddApp?: (application: APIProfileApplication, user: APIProfileUser) => void;
  /** Opens the app's own full profile from popouts, in place of the one that's built in. */
  onOpenProfile?: (user: APIProfileUser, options: { guildId: string | null; tab?: UserProfileModalTabSection }) => void;
  /** Opens what moderators see of a member. Leave it out when the viewer isn't one. */
  onOpenModView?: (user: APIProfileUser) => void;
  /** Whether the viewer can give roles to this member, so that someone without any still has the button for it. */
  canGiveRoles?: boolean;
  /** Shows a member's roles in place of `UserProfileRoleList`, also when they have none, to change them. */
  Roles?: ComponentType<UserProfileRolesProps>;
  /** Opens a DM with the user (apps' Send Message button). */
  onSendMessage?: (user: APIProfileUser) => void;
  /** Opens the server profile behind a server tag. */
  onOpenGuildProfile?: (guildId: string) => void;
  /** Goes to a mutual server (Mutual Servers tab); the profile closes first. */
  onOpenMutualGuild?: (guildId: string) => void;
  /**
   * Opens a mutual friend's profile (Mutual Friends tab); the profile closes first. Defaults to opening their
   * `UserProfileModal` with the same resolvers.
   */
  onOpenMutualFriend?: (user: APIProfileUser) => void;
  /** Opens a connected account's profile link (connections tab); without it links open in a new tab. */
  onOpenConnection?: (url: string) => void;
  /**
   * A rich presence button of an activity card. Without it, buttons with a `url` open it in a new tab (the
   * gateway sends only labels).
   */
  onActivityButtonClick?: (activity: APIActivity, index: number, user: APIProfileUser) => void;
  /** A Twitch or YouTube stream's Watch button; without it the stream opens in a new tab. */
  onWatchStream?: (activity: APIActivity, user: APIProfileUser) => void;
  /** Opens a Spotify card's album, track or artist; without it they aren't clickable. */
  onOpenSpotify?: (target: SpotifyLinkTarget) => void;
  /** Spotify cards' Play on Spotify button. The button shows a spinner until a returned promise settles. */
  onPlayOnSpotify?: (activity: APIActivity, user: APIProfileUser) => void | Promise<unknown>;
  /** Spotify cards' Listen Along button. The button shows a spinner until a returned promise settles. */
  onListenAlong?: (activity: APIActivity, user: APIProfileUser) => void | Promise<unknown>;
  /**
   * The label, tooltip and disabled state of a Spotify button, like the client's for the viewer's Spotify account
   * (e.g. "Connect Spotify" when it isn't connected).
   */
  getSpotifyButtonState?: (
    button: SpotifyButton,
    activity: APIActivity,
    user: APIProfileUser,
  ) => { label?: string; tooltip?: string; disabled?: boolean } | null | undefined;
  /** Report Issue in a game card's menu (a wrongly detected game). */
  onReportActivityIssue?: (activity: APIActivity, user: APIProfileUser) => void;
  /** Opens a widget game's profile (its cover and name); without it they aren't clickable. */
  onOpenGameProfile?: (gameId: string) => void;
  /** Report Widget in a widget's menu; without it widgets have no menu. */
  onReportWidget?: (widget: APIProfileWidget, user: APIProfileUser) => void;
  /**
   * The DM input of popouts that don't get a `renderMessageInput` (the ones messages and mentions open), e.g.
   * slate's `ChannelTextArea` with the `USER_PROFILE` type.
   */
  renderMessageInput?: (props: UserPopoutMessageInputProps) => ReactNode;
}

export const UserProfileActionsContext = createContext<UserProfileActions>({});

UserProfileActionsContext.displayName = 'UserProfileActionsContext';

export const useUserProfileActions = () => useContext(UserProfileActionsContext);
