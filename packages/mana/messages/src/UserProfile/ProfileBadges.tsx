import { useRef, type ReactElement, type RefObject } from 'react';
import clsx from 'clsx';
import {
  Anchor,
  FocusRing,
  Heading,
  HiddenVisually,
  Popout,
  RichTooltipProvider,
  Stack,
  Text,
  Tooltip,
  TooltipLayer,
  useTooltip,
  useTooltipTransition,
} from '@discord-mana/components';
import { PencilIcon, PlusSmallIcon } from '@discord-mana/icons';
import { useMessageActions } from '../MessageComponents/MessageActions';
import type { DisplayProfile } from './profile';
import { useProfileAssets } from './resolvers';
import { UserProfileThemeTypes, type UserProfileThemeType } from './theme';
import type { APIProfileBadge } from './types';
import { useUserProfileActions, type UserProfileBadgeEditor } from './UserProfileActions';
import { useUserProfileI18n } from './userProfileI18n';
import tooltipStyles from './BadgeTooltip.module.css';
import styles from './ProfileBadges.module.css';

const MAX_BADGES = 6;

// Bots' badges wrap into rows of this many (all in one row in the modal).
const BOT_BADGES_PER_ROW: Partial<Record<UserProfileThemeType, number>> = {
  POPOUT: 12,
  SIDEBAR: 12,
  VIDEO_TILE_BACKGROUND: 12,
  EMBED: 12,
};

export interface BadgeMiniTooltipProps {
  children: ReactElement;
  title: string;
  /** A small line over the title, like the badge's name when the title is its level. */
  eyebrow?: string;
  body?: string;
  /** What screen readers say instead of `body`. */
  screenReaderBody?: string;
  /** Sets the title in italics. */
  isNitro?: boolean;
  badgeImage: string;
  badgeName: string;
  /** The image moves, and is larger then. */
  isAnimated?: boolean;
  shouldShow?: boolean;
}

/** The rich tooltip over a profile badge: its image, name and details. */
export const BadgeMiniTooltip = ({
  children,
  title,
  eyebrow,
  body,
  screenReaderBody = body,
  isNitro = false,
  badgeImage,
  badgeName,
  isAnimated = false,
  shouldShow,
}: BadgeMiniTooltipProps) => {
  const { tooltipId, isVisible, targetElementRef, trigger } = useTooltip({ children, delay: 300, shouldShow });
  const transition = useTooltipTransition({ shouldShow: isVisible });
  const content = (
    <div className={tooltipStyles.content} data-mana-component="mini-premium-tooltip">
      <div className={clsx(tooltipStyles.graphic, isAnimated && tooltipStyles.graphicAnimated)} aria-hidden>
        <div className={clsx(tooltipStyles.badgeImageContainer, tooltipStyles.compact)}>
          <img src={badgeImage} alt={badgeName} className={tooltipStyles.badgeImage} />
        </div>
      </div>
      <Stack gap={4} align="center" className={tooltipStyles.titleGroup}>
        {eyebrow != null && (
          <Text variant="body-sm/medium" color="text-subtle" className={tooltipStyles.eyebrow}>
            {eyebrow}
          </Text>
        )}
        <Heading
          variant="display-sm"
          color="text-strong"
          className={clsx(tooltipStyles.title, isNitro && tooltipStyles.titleNitro)}
        >
          {title}
        </Heading>
        {body != null && (
          <Text variant="body-sm/medium" color="text-subtle" className={tooltipStyles.body}>
            {body}
          </Text>
        )}
      </Stack>
    </div>
  );
  return (
    <>
      {trigger}
      <HiddenVisually id={tooltipId}>
        {screenReaderBody != null ? `${badgeName}. ${screenReaderBody}` : badgeName}
      </HiddenVisually>
      {transition((style, show) =>
        show ? (
          <RichTooltipProvider isRichTooltip>
            <TooltipLayer
              isVisible={isVisible}
              isRendered
              targetElementRef={targetElementRef}
              content={content}
              position="top"
              align="center"
              animationStyle={style}
              positionKey={title}
            />
          </RichTooltipProvider>
        ) : null,
      )}
    </>
  );
};

BadgeMiniTooltip.displayName = 'BadgeMiniTooltip';

const DefaultBadgeTooltip = ({ badge, children }: { badge: APIProfileBadge; children: ReactElement }) => {
  const assets = useProfileAssets();
  return (
    <BadgeMiniTooltip title={badge.description} badgeImage={assets.badgeIconURL(badge)} badgeName={badge.description}>
      {children}
    </BadgeMiniTooltip>
  );
};

DefaultBadgeTooltip.displayName = 'DefaultBadgeTooltip';

interface BadgeListProps {
  userId: string;
  badges: APIProfileBadge[];
  overflowCount: number;
  isBot: boolean;
  onClose?: () => void;
  /** Lets the viewer change their own badges: a click anywhere opens the editor. */
  editor?: UserProfileBadgeEditor;
  containerRef?: RefObject<HTMLDivElement | null>;
  editButtonRef?: RefObject<HTMLButtonElement | null>;
}

const BadgeList = ({
  userId,
  badges,
  overflowCount,
  isBot,
  onClose,
  editor,
  containerRef,
  editButtonRef,
}: BadgeListProps) => {
  const i18n = useUserProfileI18n();
  const assets = useProfileAssets();
  const { openLink } = useMessageActions();
  const { BadgeTooltip = DefaultBadgeTooltip, onOpenBadge } = useUserProfileActions();
  const isOpen = editor?.isOpen ?? false;
  const canEdit = editor != null;
  const opensBadges = !isBot && onOpenBadge != null;
  const toggle = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    editor?.onOpenChange(!isOpen);
  };
  const editButtonProps = {
    ref: editButtonRef,
    type: 'button' as const,
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': isOpen,
    onClick: toggle,
  };

  if (canEdit && badges.length === 0) {
    return (
      <div ref={containerRef} className={clsx(styles.container, styles.managed, styles.customizable)}>
        <FocusRing>
          <button {...editButtonProps} className={styles.emptyState}>
            <PlusSmallIcon size="xs" color="currentColor" aria-hidden />
            <Text tag="span" variant="body-sm/normal" color="text-default">
              {i18n.BADGES}
            </Text>
          </button>
        </FocusRing>
      </div>
    );
  }

  const overflow = (
    <Text tag="span" variant="body-sm/normal" color="text-default" className={styles.hiddenCount} aria-hidden>
      {i18n.BADGE_OVERFLOW(overflowCount)}
    </Text>
  );

  return (
    <div
      ref={containerRef}
      className={clsx(
        styles.container,
        !isBot && styles.managed,
        canEdit && styles.customizable,
        canEdit && overflowCount === 0 && styles.hasAppendedEditSlot,
      )}
      aria-label={i18n.USER_BADGES}
      role="group"
      onClick={canEdit ? toggle : undefined}
    >
      {badges.map((badge, index) => {
        const link = badge.link;
        const onClick = canEdit
          ? (event: { preventDefault: () => void }) => event.preventDefault()
          : opensBadges
            ? (event: { preventDefault: () => void }) => {
                event.preventDefault();
                onOpenBadge(userId, badge);
              }
            : link != null && openLink != null
              ? (event: { preventDefault: () => void }) => {
                  event.preventDefault();
                  onClose?.();
                  openLink(link);
                }
              : undefined;
        return (
          <BadgeTooltip key={`${badge.id}-${index}`} badge={badge} userId={userId} shouldShow={!isOpen}>
            <Anchor
              href={link}
              aria-label={badge.description}
              onClick={onClick}
              {...(canEdit && { 'aria-haspopup': 'dialog', 'aria-expanded': isOpen })}
            >
              <img alt=" " aria-hidden src={assets.badgeIconURL(badge)} className={styles.badge} />
            </Anchor>
          </BadgeTooltip>
        );
      })}
      {overflowCount > 0 &&
        (opensBadges && !canEdit ? (
          <FocusRing>
            <button
              type="button"
              className={clsx(styles.overflowSlot, styles.overflowButton)}
              aria-label={i18n.BADGE_OVERFLOW_LABEL(overflowCount)}
              onClick={() => onOpenBadge(userId)}
            >
              {overflow}
            </button>
          </FocusRing>
        ) : (
          <span className={styles.overflowSlot}>
            <HiddenVisually>{i18n.BADGE_OVERFLOW_LABEL(overflowCount)}</HiddenVisually>
            {overflow}
          </span>
        ))}
      {canEdit && (
        <Tooltip text={i18n.CUSTOMIZE_BADGES} asContainer ariaHidden>
          <FocusRing>
            <button
              {...editButtonProps}
              className={clsx(
                styles.editButton,
                overflowCount > 0 ? styles.editButtonOverlay : styles.editButtonAppended,
              )}
              aria-label={i18n.CUSTOMIZE_BADGES}
            >
              <PencilIcon size="xs" color="currentColor" className={styles.editIcon} aria-hidden />
            </button>
          </FocusRing>
        </Tooltip>
      )}
    </div>
  );
};

BadgeList.displayName = 'BadgeList';

/** The viewer's own badges, with what changes them in a popout. */
const EditableBadgeList = ({
  editor,
  anchorRef,
  ...props
}: BadgeListProps & { editor: UserProfileBadgeEditor; anchorRef: RefObject<HTMLElement | null> }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const close = () => editor.onOpenChange(false);

  return (
    <Popout
      targetElementRef={anchorRef}
      position="bottom"
      align="left"
      spacing={4}
      positionKey={String(props.badges.length)}
      scrollBehavior="close"
      shouldShow={editor.isOpen}
      onRequestClose={(event) => {
        // A click on the badges closes it by itself. One on what has to stay usable, like the save bar, doesn't.
        const target = event?.target as Element | null | undefined;
        if (containerRef.current?.contains(target ?? null)) return;
        if (target?.closest('[data-keeps-badge-editor]') == null) close();
      }}
      renderPopout={() => editor.render({ onClose: close, returnFocusRef: editButtonRef })}
    >
      {() => <BadgeList {...props} editor={editor} containerRef={containerRef} editButtonRef={editButtonRef} />}
    </Popout>
  );
};

EditableBadgeList.displayName = 'EditableBadgeList';

export interface UserProfileBadgesProps {
  displayProfile: DisplayProfile | null | undefined;
  themeType: UserProfileThemeType;
  isBot?: boolean;
  onClose?: () => void;
  /** Makes the badges editable, with `badgeEditor` of the profile actions. Its popout opens under this element. */
  editorAnchorRef?: RefObject<HTMLElement | null>;
}

/** A profile's badges: six at most for users (the rest counted), every badge in rows for apps. */
export const UserProfileBadges = ({
  displayProfile,
  themeType,
  isBot = false,
  onClose,
  editorAnchorRef,
}: UserProfileBadgesProps) => {
  const { badgeEditor } = useUserProfileActions();
  const badges = displayProfile?.badges ?? [];
  const userId = displayProfile?.userId ?? '';

  if (editorAnchorRef != null && badgeEditor != null && displayProfile != null) {
    return (
      <EditableBadgeList
        userId={userId}
        badges={badges.slice(0, MAX_BADGES)}
        overflowCount={Math.max(badges.length - MAX_BADGES, 0)}
        isBot={false}
        editor={badgeEditor}
        anchorRef={editorAnchorRef}
      />
    );
  }

  if (badges.length === 0) return null;
  const overflowCount = isBot ? 0 : Math.max(badges.length - MAX_BADGES, 0);
  const rows: APIProfileBadge[][] = [];
  if (!isBot) rows.push(badges.slice(0, MAX_BADGES));
  else if (themeType === UserProfileThemeTypes.MODAL_V2) rows.push(badges);
  else {
    const size = BOT_BADGES_PER_ROW[themeType] ?? 12;
    for (let index = 0; index < badges.length; index += size) rows.push(badges.slice(index, index + size));
  }
  return (
    <>
      {rows.map((row, index) => (
        <BadgeList
          key={index}
          userId={userId}
          badges={row}
          overflowCount={overflowCount}
          isBot={isBot}
          onClose={onClose}
        />
      ))}
    </>
  );
};

UserProfileBadges.displayName = 'UserProfileBadges';
