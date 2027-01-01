import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import clsx from 'clsx';
import { Clickable, IconButton, Spinner, SpinnerTypes, Tooltip } from '@discord-mana/components';
import { PaintbrushThinIcon } from '@discord-mana/icons';
import { useUserProfileI18n } from './userProfileI18n';
import buttonStyles from './EditingPanelButtons.module.css';
import scrimStyles from './ProfileScrim.module.css';
import styles from './UserProfileModal.module.css';

const PANEL_ID = 'user-profile-editing-panel';
const ANIMATION_DURATION = 300;
const NARROW_WIDTH = 928;

// Where the button to bring the panel back hangs on the side of the profile.
const HAS_TAB_BUTTON = '(min-width: 929px) and (min-height: 550px)';

export interface EditingPanelProps {
  id: string;
  collapseButtonRef: RefObject<HTMLButtonElement | null>;
  onCollapse: () => void;
}

/** Lets the viewer change their own profile right on it. What's left out can't be changed. */
export interface UserProfileModalEditing {
  /** The column with the styles, beside the profile. */
  renderPanel: (props: EditingPanelProps) => ReactNode;
  /** Goes around the banner. */
  renderBanner: (banner: ReactNode) => ReactNode;
  /** Goes around the avatar. */
  renderAvatar: (avatar: ReactNode) => ReactNode;
  /** The names and pronouns, with the badges after them. */
  renderNames?: (badges: ReactNode) => ReactNode;
  /** Takes the place of the bio. */
  bio?: ReactNode;
  /** Adds a button for it under the connections. */
  onAddConnection?: () => void;
}

/** Opens and closes the panel, and moves the focus to the button that takes it back. */
export const useEditingPanel = () => {
  const [isExpanded, setIsExpanded] = useState(() => window.innerWidth > NARROW_WIDTH);
  const [isAnimating, setIsAnimating] = useState(false);
  const collapseButtonRef = useRef<HTMLButtonElement>(null);
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  const expandTabRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAnimating) return;
    const timer = setTimeout(() => {
      setIsAnimating(false);
      const expandButton = window.matchMedia(HAS_TAB_BUTTON).matches ? expandTabRef : expandButtonRef;
      (isExpanded ? collapseButtonRef : expandButton).current?.focus();
    }, ANIMATION_DURATION);
    return () => clearTimeout(timer);
  }, [isAnimating, isExpanded]);

  const toggle = (expanded: boolean) => () => {
    setIsAnimating(true);
    setIsExpanded(expanded);
  };
  return {
    isExpanded,
    isAnimating,
    onExpand: toggle(true),
    onCollapse: toggle(false),
    collapseButtonRef,
    expandButtonRef,
    expandTabRef,
  };
};

type EditingPanelState = ReturnType<typeof useEditingPanel>;

export const EditingPanel = ({
  panel: { isExpanded, isAnimating, onCollapse, collapseButtonRef },
  render,
}: {
  panel: EditingPanelState;
  render: UserProfileModalEditing['renderPanel'];
}) =>
  (isExpanded || isAnimating) && (
    <div className={clsx(styles.editingPanel, buttonStyles.panel, isExpanded && styles.isExpanded)}>
      {render({ id: PANEL_ID, collapseButtonRef, onCollapse })}
    </div>
  );

EditingPanel.displayName = 'UserProfileEditingPanel';

/** Under the close button, for windows without room for the one on the side. */
export const ExpandPanelButton = ({ panel: { isExpanded, isAnimating, ...panel } }: { panel: EditingPanelState }) => {
  const i18n = useUserProfileI18n();
  if (isExpanded && !isAnimating) return null;
  return (
    <div className={styles.editingPanelExpandButtonCompact}>
      <Tooltip text={i18n.SHOW_STYLES} ariaHidden>
        <IconButton
          buttonRef={panel.expandButtonRef}
          aria-label={i18n.SHOW_STYLES}
          aria-expanded={false}
          aria-controls={PANEL_ID}
          icon={PaintbrushThinIcon}
          variant="secondary"
          size="sm"
          onClick={panel.onExpand}
        />
      </Tooltip>
    </div>
  );
};

ExpandPanelButton.displayName = 'UserProfileExpandPanelButton';

/** Hangs on the side of the profile while the panel is closed. */
export const ExpandPanelTab = ({ panel: { isExpanded, expandTabRef, onExpand } }: { panel: EditingPanelState }) => {
  const i18n = useUserProfileI18n();
  if (isExpanded) return null;
  return (
    <div className={styles.editingPanelExpandButtonDefaultContainer}>
      <Tooltip text={i18n.SHOW_STYLES} delay={150} ariaHidden>
        <Clickable
          innerRef={expandTabRef}
          aria-label={i18n.SHOW_STYLES}
          aria-expanded={false}
          aria-controls={PANEL_ID}
          className={clsx(buttonStyles.tab, styles.editingPanelExpandButtonDefault)}
          onClick={onExpand}
          focusProps={{ offset: { right: 6 } }}
        >
          <PaintbrushThinIcon size="sm" color="currentColor" />
        </Clickable>
      </Tooltip>
    </div>
  );
};

ExpandPanelTab.displayName = 'UserProfileExpandPanelTab';

/** Covers the profile while another one loads in its place, or when it can't be changed. */
export const ProfileScrim = ({ isVisible, isLoading }: { isVisible: boolean; isLoading: boolean }) => (
  <div className={clsx(scrimStyles.scrim, isVisible && scrimStyles.isVisible)}>
    {isLoading && <Spinner type={SpinnerTypes.SPINNING_CIRCLE_SIMPLE} />}
  </div>
);

ProfileScrim.displayName = 'UserProfileScrim';
