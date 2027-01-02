import {
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import clsx from 'clsx';
import {
  AccessibilityPreferencesContext,
  Button,
  Clickable,
  EditableText,
  H,
  HeadingLevel,
  HiddenVisually,
  IndicatorDot,
  ModalRoot,
  ModalTransitionState,
  ScrollerThin,
  Text,
  TextButton,
  isThemeDark,
  getThemeClassName,
  type ModalTransitionStateValue,
} from '@discord-mana/components';
import { ChatIcon, WarningIcon, XSmallIcon } from '@discord-mana/icons';
import { getDefaultConnectedAccountIconURL } from '@discord-mana/icons/artwork';
import { UserProfileConnections } from './ConnectedAccounts';
import { UserProfileCustomStatus } from './CustomStatusBubble';
import { UserProfileBadges } from './ProfileBadges';
import { MemberSince } from './MemberSince';
import { ProfileBackdrop } from './ProfileBackdrop';
import { useProfileWidth } from './useProfileWidth';
import { ProfileButtons } from './ProfileButtons';
import {
  EditingPanel,
  ExpandPanelButton,
  ExpandPanelTab,
  ProfileScrim,
  useEditingPanel,
  type UserProfileModalEditing,
} from './ProfileEditing';
import type { UserProfileOtherProfile } from './ProfileMenus';
import { ProfileOverlays } from './ProfileOverlays';
import { useIsRestricted } from './RestrictionParts';
import { ProfileRoles, useHasRoles } from './ProfileRoles';
import { RestrictedProfile } from './RestrictedProfile';
import { UserBio, UserProfileSection, type UserProfileModalTabSection } from './ProfileSections';
import { useMessageResolvers } from '../MessageComponents/resolvers';
import { getUserDisplayName } from './profile';
import { useProfileAssets } from './resolvers';
import {
  USER_PROFILE_SPECS,
  UserProfileThemeTypes,
  useProfileThemeColors,
  useProfileThemeStyle,
  useUserProfileThemeContext,
} from './theme';
import { type APIProfileFrameLayer, type APIProfileUser } from './types';
import { UserBanner } from './UserBanner';
import type { UserPopoutMessageInputProps } from './UserPopout';
import { useOpenUserProfileModal } from './openUserProfileModal';
import { UserProfileAvatar } from './UserProfileAvatar';
import { useUserProfileActions } from './UserProfileActions';
import { useUserProfileI18n } from './userProfileI18n';
import { ProfileEffects } from './ProfileEffects';
import { ProfileFrame, getProfileFrameStyle, useProfileFrameFadeIn } from './ProfileFrame';
import { useHoverOrFocus } from './useHoverOrFocus';
import { UserProfileThemeContainer } from './UserProfileThemeContainer';
import { UserProfileUsernameSection } from './UsernameSection';
import {
  isNonUserBot,
  normalizePresence,
  pickUserProfileDataProps,
  useUserProfileData,
  type UserProfileData,
  type UserProfileDataProps,
} from './useUserProfileData';
import { getLiveActivities } from './activities';
import { UserProfileActivityCard } from './UserProfileActivityCard';
import {
  LoadingRows,
  UserProfileEmptyState,
  UserProfileMutualFriendsTab,
  UserProfileMutualGuildsTab,
  type UserProfileMutualFriend,
  type UserProfileMutualGuild,
} from './UserProfileMutuals';
import activityTabStyles from './ActivityTab.module.css';
import noteStyles from './NoteField.module.css';
import emptyStyles from './EmptyActivity.module.css';
import noticeStyles from './ProfileNotice.module.css';
import tabBarStyles from './TabBar.module.css';
import styles from './UserProfileModal.module.css';
import rootStyles from './UserProfileModalRoot.module.css';
import tabStyles from './UserProfileModalTabs.module.css';
import { UserProfileWidgetsTab } from './ProfileWidgets/UserProfileWidgets';
import { ProfileWidgetDataContext } from './widgets';

const THEME_TYPE = UserProfileThemeTypes.MODAL_V2;

export interface UserProfileNoticeProps {
  icon: ReactNode;
  message: string;
  type?: 'success' | 'failure';
  /** At its end, to try again. */
  actionLabel?: string;
  onAction?: () => void;
  isActionDisabled?: boolean;
}

/** A short message at the top of a profile. */
export const UserProfileNotice = ({
  icon,
  message,
  type,
  actionLabel,
  onAction,
  isActionDisabled,
}: UserProfileNoticeProps) => (
  <div className={noticeStyles.container}>
    <div className={noticeStyles.content} data-type={type}>
      <div className={noticeStyles.icon}>{icon}</div>
      <Text variant="body-sm/semibold" color="text-strong">
        {message}
      </Text>
      {actionLabel != null && onAction != null && (
        <div className={noticeStyles.actionButton}>
          <TextButton
            autoFocus
            textVariant="body-sm/semibold"
            text={actionLabel}
            disabled={isActionDisabled}
            onClick={onAction}
          />
        </div>
      )}
    </div>
  </div>
);

UserProfileNotice.displayName = 'UserProfileNotice';

/** The notice a profile shows when parts of it couldn't be loaded. */
export const UserProfileFetchErrorNotice = ({
  onRetry,
  isRetryDisabled,
}: {
  onRetry?: () => void;
  isRetryDisabled?: boolean;
}) => {
  const i18n = useUserProfileI18n();
  return (
    <UserProfileNotice
      icon={<WarningIcon size="custom" width={18} height={18} color="var(--icon-feedback-warning)" />}
      message={i18n.UNABLE_TO_LOAD_PROFILE}
      actionLabel={i18n.RETRY}
      onAction={onRetry}
      isActionDisabled={isRetryDisabled}
    />
  );
};

UserProfileFetchErrorNotice.displayName = 'UserProfileFetchErrorNotice';

const NoteSection = ({ data, startsEditing }: { data: UserProfileData; startsEditing: boolean }) => {
  const i18n = useUserProfileI18n();
  const actions = useUserProfileActions();
  const [edited, setEdited] = useState<string>();
  const noteRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (startsEditing) noteRef.current?.focus();
  }, [startsEditing]);

  const note = edited ?? data.note ?? '';
  // Without `onUpdateNote` the note can't be written, so an empty one isn't shown.
  if (actions.onUpdateNote == null && note === '') return null;
  return (
    <UserProfileSection
      heading={i18n.NOTE}
      headingVariant="body-xs/medium"
      headingColor="text-subtle"
      className={styles.section}
    >
      <div className={clsx(noteStyles.container, styles.note)}>
        <EditableText
          inputRef={noteRef}
          value={note}
          onCommit={(value) => {
            if (value === note) return;
            setEdited(value);
            void actions.onUpdateNote?.(data.user, value);
          }}
          autoComplete="off"
          defaultDirty
          hideLabel
          multiline
          paddingBlock="md"
          scrollIntoViewOnFocus
          readOnly={actions.onUpdateNote == null}
          preview={
            note.length > 0 ? (
              <Text variant="body-sm/normal" color="text-default">
                {note}
              </Text>
            ) : null
          }
          label={i18n.NOTE_LABEL}
          placeholder={i18n.NOTE_PLACEHOLDER}
          maxLength={256}
        />
      </div>
    </UserProfileSection>
  );
};

NoteSection.displayName = 'UserProfileModalNoteSection';

const ProfileColumn = ({
  data,
  isCurrentUser,
  guildId,
  showNote,
  showStatus,
  onSendMessage,
  hasEntered,
  startsWithNote,
  startsWithConnections,
  fadeInProfileFrame,
  otherProfile,
  editing,
  isBusy,
}: {
  data: UserProfileData;
  showNote: boolean;
  showStatus: boolean;
  isCurrentUser: boolean;
  guildId: string | null;
  onSendMessage?: () => void;
  hasEntered: boolean;
  startsWithNote: boolean;
  startsWithConnections: boolean;
  fadeInProfileFrame: boolean;
  otherProfile?: UserProfileOtherProfile | null;
  editing?: UserProfileModalEditing | null;
  isBusy: boolean;
}) => {
  const i18n = useUserProfileI18n();
  const assets = useProfileAssets();
  const actions = useUserProfileActions();
  const { user, displayProfile } = data;
  // Without a server profile the modal shows the main one: no nickname and no roles.
  const serverProfile = displayProfile?.guildId != null;
  const { ref, compact } = useProfileWidth();
  const avatarSize = compact?.specs.avatarSize ?? USER_PROFILE_SPECS[THEME_TYPE]!.avatarSize;
  const avatarSrc = assets.profileAvatarURL({
    user,
    guildId: displayProfile?.guildId,
    memberAvatar: data.member?.avatar,
    canAnimate: false,
    size: avatarSize,
  });
  const hasRoles = useHasRoles(data);
  const connections = data.profile?.connected_accounts ?? [];
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const hasConnections = connections.length > 0;
  const connectionsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (startsWithConnections && hasEntered && hasConnections) {
      connectionsRef.current?.scrollIntoView({ behavior: reducedMotion.enabled ? 'auto' : 'smooth' });
    }
  }, [startsWithConnections, hasEntered, hasConnections, reducedMotion.enabled]);

  // As state, so that the editor only comes once its anchor is in the page.
  const [badgeEditorAnchor, setBadgeEditorAnchor] = useState<HTMLDivElement | null>(null);
  const badgeEditorRef = useMemo(() => ({ current: badgeEditorAnchor }), [badgeEditorAnchor]);
  const { isHoveringOrFocusing, handlers } = useHoverOrFocus();
  const banner = (
    <UserBanner
      userId={user.id}
      displayProfile={displayProfile}
      avatarSrc={avatarSrc}
      avatarSpecs={compact?.specs}
      themeType={THEME_TYPE}
    />
  );
  const avatar = (
    <UserProfileAvatar
      user={user}
      displayProfile={displayProfile}
      guildId={guildId}
      member={data.member}
      presence={data.presence}
      showStatus={showStatus}
      avatarDecorationOverride={data.avatarDecoration}
      avatarSize={avatarSize}
      hasOverlay={editing != null}
      onOpenAvatar={
        editing == null && actions.onOpenAvatar != null && avatarSrc != null
          ? () => actions.onOpenAvatar?.(user, avatarSrc)
          : undefined
      }
    />
  );
  const badges = (
    <UserProfileBadges
      displayProfile={displayProfile}
      themeType={THEME_TYPE}
      isBot={user.bot === true}
      editorAnchorRef={isCurrentUser && hasEntered && badgeEditorAnchor != null ? badgeEditorRef : undefined}
    />
  );
  return (
    <main ref={ref} className={clsx(styles.profile, compact && styles[compact.width])} aria-busy={isBusy} {...handlers}>
      <div className={styles.profileHeader}>
        <div className={styles.profileHeaderBannerContainer}>{editing?.renderBanner(banner) ?? banner}</div>
        {editing?.renderAvatar(avatar) ?? avatar}
        {!isNonUserBot(user) && (
          <UserProfileCustomStatus
            user={user}
            displayName={data.displayName}
            emoji={data.customStatus?.emoji}
            state={data.customStatus?.state}
            isCurrentUser={isCurrentUser}
            themeType={THEME_TYPE}
            disableToolbar={user.bot === true}
            hasEntered={hasEntered}
          />
        )}
      </div>
      <ScrollerThin fade className={styles.profileBody}>
        <div>
          {editing?.renderNames?.(badges) ?? (
            <UserProfileUsernameSection
              user={user}
              displayName={serverProfile ? data.displayName : getUserDisplayName(user)}
              displayNameStyles={serverProfile ? (data.member?.display_name_styles ?? undefined) : undefined}
              displayNameSize="lg"
              pronouns={displayProfile?.pronouns}
              trailing={badges}
            />
          )}
          <div ref={setBadgeEditorAnchor} />
        </div>

        <ProfileOverlays data={data} />

        <ProfileButtons
          data={data}
          isCurrentUser={isCurrentUser}
          guildId={guildId}
          onSendMessage={onSendMessage}
          otherProfile={otherProfile}
        />

        {editing?.bio}

        {editing?.bio === undefined && displayProfile?.bio != null && displayProfile.bio !== '' && (
          <UserProfileSection heading={i18n.BIO} hideHeading className={styles.section}>
            <UserBio userBio={displayProfile.bio} />
          </UserProfileSection>
        )}
        <UserProfileSection
          heading={user.bot === true && data.member == null ? i18n.CREATED_ON : i18n.MEMBER_SINCE}
          headingVariant="body-xs/medium"
          headingColor="text-subtle"
          className={styles.section}
        >
          <MemberSince data={data} />
        </UserProfileSection>

        {data.friendsSince != null && (
          <UserProfileSection
            heading={i18n.FRIENDS_SINCE}
            headingVariant="body-xs/medium"
            headingColor="text-subtle"
            className={styles.section}
          >
            <Text variant="body-sm/normal">{i18n.DATE_FORMAT(data.friendsSince)}</Text>
          </UserProfileSection>
        )}

        {serverProfile && hasRoles && (
          <UserProfileSection
            heading={i18n.ROLES}
            headingVariant="body-xs/medium"
            headingColor="text-subtle"
            className={clsx(styles.section, styles.profileRolesSection)}
          >
            <ProfileRoles data={data} />
          </UserProfileSection>
        )}
        {(hasConnections || editing?.onAddConnection != null) && (
          <UserProfileSection
            ref={connectionsRef}
            heading={i18n.CONNECTIONS}
            headingVariant="body-xs/medium"
            headingColor="text-subtle"
            className={styles.section}
          >
            <UserProfileConnections
              connectedAccounts={connections}
              className={styles.profileAppConnections}
              onAdd={editing?.onAddConnection}
            />
          </UserProfileSection>
        )}
        {!isNonUserBot(user) && showNote && <NoteSection data={data} startsEditing={startsWithNote && hasEntered} />}
      </ScrollerThin>
      {data.profileEffect != null && (
        <ProfileEffects profileEffect={data.profileEffect} isHovering={isHoveringOrFocusing} />
      )}
      {data.profileFrame != null && (
        <ProfileFrame frame={data.profileFrame} filterLayer={isNotBottomStaple} fadeIn={fadeInProfileFrame} />
      )}
    </main>
  );
};

ProfileColumn.displayName = 'UserProfileModalProfileColumn';

// The modal's profile column runs into its tabs at the bottom: no bottom staples.
const isNotBottomStaple = ({ type, anchor }: APIProfileFrameLayer) => type !== 'staple' || anchor !== 'bottom';

const EmptyActivity = ({ data, onSendMessage }: { data: UserProfileData; onSendMessage?: () => void }) => {
  const i18n = useUserProfileI18n();
  const [body] = useState(
    () =>
      i18n.NO_ACTIVITY_BODIES[Math.floor(Math.random() * i18n.NO_ACTIVITY_BODIES.length)] ??
      i18n.NO_ACTIVITY_BODIES[0]!,
  );
  return (
    <UserProfileEmptyState heading={i18n.NO_ACTIVITY_TITLE(data.displayName)} body={body(data.displayName)}>
      {onSendMessage != null && (
        <div className={emptyStyles.buttonRow}>
          <Button variant="secondary" size="sm" icon={ChatIcon} text={i18n.MESSAGE} onClick={onSendMessage} />
        </div>
      )}
    </UserProfileEmptyState>
  );
};

EmptyActivity.displayName = 'UserProfileModalEmptyActivity';

const CONNECTIONS = [
  'steam',
  'playstation',
  'xbox',
  'twitch',
  'battlenet',
  'leagueoflegends',
  'epicgames',
  'riotgames',
  'roblox',
  'spotify',
  'youtube',
  'crunchyroll',
  'bungie',
];

/** The viewer's own Activity tab without any: what to connect, so that there is some. */
const EmptyOwnActivity = () => {
  const i18n = useUserProfileI18n();
  const { onConnectAccounts, onAddGame } = useUserProfileActions();
  const { theme } = useUserProfileThemeContext();
  const variant = isThemeDark(theme) ? 'dark' : 'light';
  return (
    <UserProfileEmptyState heading={i18n.NO_OWN_ACTIVITY_TITLE} body={i18n.NO_OWN_ACTIVITY_BODY}>
      <div className={emptyStyles.connectionPlatforms}>
        {CONNECTIONS.map((type) => {
          const icon = getDefaultConnectedAccountIconURL(type, variant);
          return icon != null && <img key={type} src={icon} alt="" className={emptyStyles.connectionIcon} />;
        })}
      </div>
      <div className={emptyStyles.buttonRow}>
        {onConnectAccounts != null && (
          <Button variant="secondary" size="sm" text={i18n.CONNECT_ACCOUNTS} onClick={onConnectAccounts} />
        )}
        {onAddGame != null && <Button variant="secondary" size="sm" text={i18n.ADD_GAME} onClick={onAddGame} />}
      </div>
    </UserProfileEmptyState>
  );
};

EmptyOwnActivity.displayName = 'UserProfileModalEmptyOwnActivity';

/** What someone did in the last weeks, under what they do now. */
export interface UserProfileRecentActivity {
  /** `RecentActivityCard`s, newest first. */
  cards: ReactElement[];
  /** Under the heading. */
  introText?: ReactNode;
  isLoading: boolean;
}

/** The Activity tab: a card for each thing they do now, and for what they did before. */
const ActivityTab = ({
  data,
  recentActivity,
  isCurrentUser,
  onSendMessage,
}: {
  data: UserProfileData;
  recentActivity?: UserProfileRecentActivity;
  isCurrentUser: boolean;
  onSendMessage?: () => void;
}) => {
  const i18n = useUserProfileI18n();
  const status = data.presence?.status ?? 'offline';
  const activities = status === 'offline' || status === 'invisible' ? [] : getLiveActivities(data.presence);
  const recentCards = recentActivity?.cards ?? [];
  if (activities.length === 0 && recentCards.length === 0) {
    if (recentActivity?.isLoading === true) {
      return (
        <div className={activityTabStyles.cards}>
          <LoadingRows count={8} iconSize={60} className={activityTabStyles.loadingItem} />
        </div>
      );
    }
    return isCurrentUser ? <EmptyOwnActivity /> : <EmptyActivity data={data} onSendMessage={onSendMessage} />;
  }
  return (
    <ScrollerThin
      fade
      scrollbarGutter="stable"
      className={clsx(tabStyles.tabPanelScroller, activityTabStyles.scroller)}
    >
      {activities.length > 0 && (
        <UserProfileSection
          heading={i18n.CURRENT_ACTIVITY}
          headingVariant="body-xs/medium"
          headingColor="text-subtle"
          className={styles.section}
        >
          <ul className={activityTabStyles.cards}>
            {activities.map((activity, index) => (
              <li key={`live-${index}`}>
                <UserProfileActivityCard user={data.user} activity={activity} isCurrentUser={isCurrentUser} />
              </li>
            ))}
          </ul>
        </UserProfileSection>
      )}
      {recentCards.length > 0 && (
        <UserProfileSection
          heading={i18n.RECENT_ACTIVITY}
          headingVariant="body-xs/medium"
          headingColor="text-subtle"
          introText={recentActivity?.introText}
          className={styles.section}
        >
          <ul className={activityTabStyles.cards}>
            {recentCards.map((card) => (
              <li key={card.key}>{card}</li>
            ))}
          </ul>
        </UserProfileSection>
      )}
    </ScrollerThin>
  );
};

ActivityTab.displayName = 'UserProfileModalActivityTab';

const TabPanelContent = ({
  section,
  data,
  recentActivity,
  isCurrentUser,
  onSendMessage,
  onSelectFriend,
  onSelectGuild,
}: {
  section: UserProfileModalTabSection;
  data: UserProfileData;
  recentActivity?: UserProfileRecentActivity;
  isCurrentUser: boolean;
  onSendMessage?: () => void;
  onSelectFriend?: (friend: UserProfileMutualFriend) => void;
  onSelectGuild?: (guild: UserProfileMutualGuild) => void;
}) => {
  const resolvers = useMessageResolvers();
  switch (section) {
    case 'WIDGETS':
      return (
        <UserProfileWidgetsTab
          widgets={data.widgets}
          user={data.user}
          userName={data.displayName}
          isCurrentUser={isCurrentUser}
        />
      );
    case 'MUTUAL_FRIENDS':
      return (
        <UserProfileMutualFriendsTab
          friends={data.mutualFriends}
          count={data.mutualFriendsCount}
          getPresence={(friend) =>
            normalizePresence(friend.presence !== undefined ? friend.presence : resolvers.getUserPresence?.(friend.id))
          }
          onSelectFriend={onSelectFriend}
        />
      );
    case 'MUTUAL_GUILDS':
      return <UserProfileMutualGuildsTab guilds={data.mutualGuilds} onSelectGuild={onSelectGuild} />;
    default:
      return (
        <ActivityTab
          data={data}
          recentActivity={recentActivity}
          isCurrentUser={isCurrentUser}
          onSendMessage={onSendMessage}
        />
      );
  }
};

TabPanelContent.displayName = 'UserProfileModalTabPanelContent';

const Tabs = ({
  data,
  isCurrentUser,
  initialTabSection,
  tabContents = {},
  canLeaveTab,
  newContentTabs = [],
  recentActivity,
  onSendMessage,
  onSelectFriend,
  onSelectGuild,
}: {
  data: UserProfileData;
  isCurrentUser: boolean;
  initialTabSection?: UserProfileModalTabSection;
  tabContents?: UserProfileModalProps['tabContents'];
  canLeaveTab?: UserProfileModalProps['canLeaveTab'];
  newContentTabs?: UserProfileModalTabSection[];
  recentActivity?: UserProfileRecentActivity;
  onSendMessage?: () => void;
  onSelectFriend?: (friend: UserProfileMutualFriend) => void;
  onSelectGuild?: (guild: UserProfileMutualGuild) => void;
}) => {
  const i18n = useUserProfileI18n();
  // A profile that couldn't be loaded says that there are none.
  const friendCount = data.mutualFriendsCount ?? (data.hasFailed ? 0 : undefined);
  const guildCount = data.mutualGuilds?.length ?? (data.hasFailed ? 0 : undefined);
  const countLabel = (count: number | undefined, none: string, label: string, counted: (count: number) => string) =>
    count === undefined ? label : count === 0 ? none : counted(count);
  const tabs: { section: UserProfileModalTabSection; label: string }[] = [
    // Widgets get the first tab, so the profile opens on them.
    ...(data.user.bot !== true && (data.widgets.length > 0 || tabContents.WIDGETS !== undefined)
      ? [{ section: 'WIDGETS' as const, label: i18n.BOARD }]
      : []),
    // Apps only have it while there's something in it.
    ...(data.user.bot !== true || getLiveActivities(data.presence).length > 0
      ? [{ section: 'ACTIVITY' as const, label: i18n.ACTIVITY }]
      : []),
    ...(tabContents.WISHLIST !== undefined ? [{ section: 'WISHLIST' as const, label: i18n.WISHLIST }] : []),
    ...(isCurrentUser || data.user.bot === true
      ? []
      : [
          {
            section: 'MUTUAL_FRIENDS' as const,
            label: countLabel(friendCount, i18n.NO_MUTUAL_FRIENDS, i18n.MUTUAL_FRIENDS, i18n.MUTUAL_FRIENDS_COUNT),
          },
        ]),
    ...(isCurrentUser
      ? []
      : [
          {
            section: 'MUTUAL_GUILDS' as const,
            label: countLabel(guildCount, i18n.NO_MUTUAL_SERVERS, i18n.MUTUAL_SERVERS, i18n.MUTUAL_SERVERS_COUNT),
          },
        ]),
    ...(tabContents.DATA_ACCESS !== undefined ? [{ section: 'DATA_ACCESS' as const, label: i18n.DATA_ACCESS }] : []),
  ];
  const focusTab = (event: KeyboardEvent<HTMLElement>) => {
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')];
    const index = items.findIndex((item) => item === document.activeElement);

    const next = {
      ArrowRight: (index + 1) % items.length,
      ArrowLeft: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];

    if (next !== undefined) {
      event.preventDefault();
      items[next]?.focus();
    }
  };

  const [selected, setSelected] = useState<UserProfileModalTabSection | null>(null);
  const getTab = (section: UserProfileModalTabSection | null | undefined) =>
    tabs.find((tab) => tab.section === section);
  const current = getTab(selected) ?? getTab(initialTabSection) ?? tabs[0]!;
  const { primaryColor } = useUserProfileThemeContext();
  const panelId = `${current.section.toLowerCase()}-tab`;
  return (
    <div className={tabStyles.container}>
      <ScrollerThin orientation="horizontal" fade scrollbarGutter={false} className={tabStyles.tabListScroller}>
        <div className={tabBarStyles.top} role="tablist" aria-orientation="horizontal" onKeyDown={focusTab}>
          {tabs.map((tab) => {
            const isSelected = tab.section === current.section;
            const hasNewContent = !isSelected && newContentTabs.includes(tab.section);
            return (
              <Clickable
                key={tab.section}
                className={clsx(tabStyles.tabBarItem, tabBarStyles.item, isSelected && tabBarStyles.selected)}
                role="tab"
                aria-selected={isSelected}
                aria-controls={isSelected ? panelId : undefined}
                aria-disabled={false}
                tabIndex={isSelected ? 0 : -1}
                aria-label={hasNewContent ? i18n.TAB_NEW_CONTENT(tab.label) : tab.label}
                onClick={() => {
                  if (tab.section === current.section || (canLeaveTab?.(current.section) ?? true))
                    setSelected(tab.section);
                }}
              >
                <Text variant="body-sm/semibold" color="none" className={tabBarStyles.itemText}>
                  {tab.label}
                  {hasNewContent && (
                    <IndicatorDot
                      variant={primaryColor != null ? 'neutral' : 'primary'}
                      className={tabStyles.newContentDot}
                    />
                  )}
                </Text>
              </Clickable>
            );
          })}
        </div>
      </ScrollerThin>
      <div aria-label={current.label} className={tabStyles.tabBarPanel} role="tabpanel" id={panelId} tabIndex={-1}>
        <HeadingLevel
          component={
            <HiddenVisually>
              <H>{current.label}</H>
            </HiddenVisually>
          }
        >
          {tabContents[current.section] ?? (
            <TabPanelContent
              section={current.section}
              data={data}
              recentActivity={recentActivity}
              isCurrentUser={isCurrentUser}
              onSendMessage={onSendMessage}
              onSelectFriend={onSelectFriend}
              onSelectGuild={onSelectGuild}
            />
          )}
        </HeadingLevel>
      </div>
    </div>
  );
};

Tabs.displayName = 'UserProfileModalTabs';

/**
 * The profile's data comes from the props (`profile`, `presence`, `activities`, `note`, `relationshipType`,
 * `guild`, `roles`, `mutualGuilds`, `mutualFriends`, `memberSince`), else from the resolvers.
 */
export interface UserProfileModalProps extends UserProfileDataProps {
  /** The user (GET /users/{id}): names, avatar, avatar decoration, nameplate, server tag, flags. */
  user: APIProfileUser;
  /** The viewer (defaults to the `getCurrentUser` resolver). */
  currentUser?: APIProfileUser | null;
  guildId?: string | null;
  channelId?: string | null;
  /** The tab it opens on instead of the first. It can still change until the viewer picks another one. */
  initialTabSection?: UserProfileModalTabSection;
  transitionState: ModalTransitionStateValue | null | undefined;
  onClose: () => void;
  /** Opens a DM with the user (the Message buttons); defaults to `onSendMessage` from the profile actions. */
  onSendMessage?: () => void;
  renderMessageInput?: (props: UserPopoutMessageInputProps) => ReactNode;
  /** Shows the Note section. Defaults to `true`. */
  showNote?: boolean;
  /** Puts the focus in the note when the modal has opened. */
  startsWithNote?: boolean;
  /** Scrolls to the connected accounts when the modal has opened. */
  startsWithConnections?: boolean;
  /** Shows the online status on the avatar. Defaults to `true`. */
  showStatus?: boolean;
  /** Takes the place of what tabs usually show. The `WIDGETS` and `WISHLIST` tabs are there when they're in here. */
  tabContents?: Partial<Record<UserProfileModalTabSection, ReactNode>>;
  /** Keeps the viewer on a tab when it returns false, like with changes that aren't saved. */
  canLeaveTab?: (section: UserProfileModalTabSection) => boolean;
  /** Tabs with a dot, because something in them is new to the viewer. */
  newContentTabs?: UserProfileModalTabSection[];
  /** What they did in the last weeks, for the Activity tab. */
  recentActivity?: UserProfileRecentActivity;
  /** Floats at the bottom, for saving changes to the viewer's own profile. */
  toolbar?: ReactNode;
  /** In the menu: their main profile, or the one in a server. */
  otherProfile?: UserProfileOtherProfile | null;
  /** A short message at the top. */
  notice?: ReactNode;
  /** Makes it an editor, for the viewer's own profile. */
  editing?: UserProfileModalEditing | null;
  /** Another profile of theirs loads, which takes the place of this one. */
  isSwitching?: boolean;
  /** Loads again what couldn't be loaded. */
  onRetry?: () => void;
  /** Shows the theme and banner that the profile would have with Nitro. */
  forceShowPremium?: boolean;
  /** What shakes when it can't be closed. */
  contentRef?: Ref<HTMLDivElement>;
}

/**
 * The full profile: the profile card on the left (banner, avatar, name, buttons, bio, member since, roles,
 * connections and note) and tabs for activity, mutual friends and mutual servers. Open it with
 * `openUserProfileModal`.
 */
export const UserProfileModal = ({
  user: userProp,
  currentUser: currentUserProp,
  guildId = null,
  initialTabSection,
  transitionState,
  onClose,
  onSendMessage: onSendMessageProp,
  showNote = true,
  startsWithNote = false,
  startsWithConnections = false,
  showStatus = true,
  tabContents,
  canLeaveTab,
  newContentTabs,
  recentActivity,
  toolbar,
  otherProfile,
  notice,
  editing,
  isSwitching = false,
  onRetry,
  forceShowPremium = false,
  contentRef,
  ...props
}: UserProfileModalProps) => {
  const i18n = useUserProfileI18n();
  const assets = useProfileAssets();
  const actions = useUserProfileActions();
  const resolvers = useMessageResolvers();
  const data = useUserProfileData(userProp, guildId, pickUserProfileDataProps(props));
  const { user, displayProfile } = data;
  const [isShown, setIsShown] = useState(false);
  const panel = useEditingPanel();

  const isRestricted = useIsRestricted(data);
  const currentUser = currentUserProp !== undefined ? currentUserProp : (resolvers.getCurrentUser?.() ?? null);
  const isCurrentUser = currentUser != null && user.id === currentUser.id;
  // Like the name in the profile, the heading has the server nickname only on a server profile.
  const displayName = displayProfile?.guildId != null ? data.displayName : getUserDisplayName(user);
  const ownLabel = data.guild != null ? i18n.OWN_SERVER_PROFILE_LABEL(data.guild.name) : i18n.OWN_PROFILE_LABEL;
  const label = isCurrentUser ? ownLabel : i18n.PROFILE_LABEL(displayName);
  const headingId = useId();
  const avatarSrc = assets.profileAvatarURL({ user, canAnimate: false, size: 120 });
  const { theme, primaryColor, secondaryColor } = useProfileThemeColors({
    displayProfile,
    avatarSrc,
    isPreview: forceShowPremium,
  });
  const { profileThemeStyle } = useProfileThemeStyle({ theme, themeType: null, primaryColor, secondaryColor });
  const openModal = useOpenUserProfileModal();
  const widgetData = useMemo(
    () => ({ games: data.widgetGames, applications: data.widgetApplications }),
    [data.widgetGames, data.widgetApplications],
  );
  const fadeInProfileFrame = useProfileFrameFadeIn(displayProfile?.profileFrameSkuId, data.profileFrame);
  const { profileFrameStyle, profileFrameClassName } = getProfileFrameStyle(data.profileFrame);
  const onSelectFriend = (friend: UserProfileMutualFriend) => {
    onClose();
    if (actions.onOpenMutualFriend != null) actions.onOpenMutualFriend(friend);
    else openModal({ user: friend, currentUser, guildId, channelId: props.channelId, showNote, showStatus });
  };
  const onSelectGuild =
    actions.onOpenMutualGuild != null
      ? (guild: UserProfileMutualGuild) => {
          onClose();
          actions.onOpenMutualGuild?.(guild.id);
        }
      : undefined;
  const onSendMessage =
    onSendMessageProp ??
    (actions.onSendMessage != null && !isCurrentUser
      ? () => {
          onClose();
          actions.onSendMessage?.(user);
        }
      : undefined);

  // Changes to a profile that couldn't be loaded would be lost.
  const isScrimVisible = isSwitching || (editing != null && data.hasFailed);

  if (isRestricted && !isShown) {
    return (
      <RestrictedProfile
        data={data}
        transitionState={transitionState}
        onClose={onClose}
        onShow={() => setIsShown(true)}
      />
    );
  }

  return (
    <ModalRoot
      transitionState={transitionState}
      className={rootStyles.root}
      fullscreenOnMobile
      hideShadow
      aria-labelledby={headingId}
    >
      <div ref={contentRef}>
        <div
          className={clsx(
            styles.layoutContainer,
            profileFrameClassName,
            editing != null && [
              styles.editingPanelEnabled,
              panel.isExpanded && styles.editingPanelExpanded,
              panel.isAnimating && styles.isAnimating,
            ],
          )}
          style={profileFrameStyle}
        >
          <div className={getThemeClassName(theme)} style={profileThemeStyle}>
            <div className={rootStyles.modalHeaderButtons}>
              <Button variant="secondary" size="sm" icon={XSmallIcon} aria-label={i18n.CLOSE} onClick={onClose} />
              <HiddenVisually>
                <H id={headingId}>{label}</H>
              </HiddenVisually>
              {editing != null && <ExpandPanelButton panel={panel} />}
            </div>
            {editing != null && <ExpandPanelTab panel={panel} />}
          </div>
          <HeadingLevel>
            {editing != null && <EditingPanel panel={panel} render={editing.renderPanel} />}
            <UserProfileThemeContainer
              userId={user.id}
              displayProfile={displayProfile}
              avatarSrc={avatarSrc}
              themeType={THEME_TYPE}
              profileFrame={data.profileFrame}
              forceShowPremium={forceShowPremium}
              className={clsx(rootStyles.outer, styles.profileContentOuter)}
              innerClassName={styles.profileContentInner}
            >
              <ProfileBackdrop data={data} />
              {data.hasFailed && !isSwitching && (
                <div className={styles.noticeContainer} role="alert">
                  <UserProfileFetchErrorNotice onRetry={onRetry} />
                </div>
              )}
              {!data.hasFailed && notice != null && <div className={styles.noticeContainer}>{notice}</div>}
              <div className={styles.profileCardToastContainer} />
              <ProfileScrim isVisible={isScrimVisible} isLoading={isSwitching} />
              <div className={styles.profileContentColumns} inert={isScrimVisible}>
                <ProfileColumn
                  data={data}
                  isCurrentUser={isCurrentUser}
                  guildId={guildId}
                  showNote={showNote}
                  startsWithNote={startsWithNote}
                  startsWithConnections={startsWithConnections}
                  showStatus={showStatus}
                  onSendMessage={onSendMessage}
                  hasEntered={transitionState == null || transitionState === ModalTransitionState.ENTERED}
                  fadeInProfileFrame={fadeInProfileFrame}
                  otherProfile={otherProfile}
                  editing={editing}
                  isBusy={isSwitching}
                />
                <ProfileWidgetDataContext.Provider value={widgetData}>
                  <Tabs
                    data={data}
                    isCurrentUser={isCurrentUser}
                    initialTabSection={initialTabSection}
                    tabContents={tabContents}
                    canLeaveTab={canLeaveTab}
                    newContentTabs={newContentTabs}
                    recentActivity={recentActivity}
                    onSendMessage={onSendMessage}
                    onSelectFriend={onSelectFriend}
                    onSelectGuild={onSelectGuild}
                  />
                </ProfileWidgetDataContext.Provider>
              </div>
            </UserProfileThemeContainer>
          </HeadingLevel>
        </div>
        {toolbar != null && <div className={styles.pendingChangesToolbar}>{toolbar}</div>}
      </div>
    </ModalRoot>
  );
};

UserProfileModal.displayName = 'UserProfileModal';
