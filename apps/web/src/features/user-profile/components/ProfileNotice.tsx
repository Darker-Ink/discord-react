import { intl, t } from '@discord/i18n';
import { animated, useTransition } from '@react-spring/web';
import {
  AccessibilityAnnouncer,
  AccessibilityPreferencesContext,
  CheckmarkLargeIcon,
  UserProfileNotice,
  XLargeIcon,
} from 'discord-mana';
import { useContext, useEffect } from 'react';
import { useProfileNotice, type ProfileNoticeKind } from '@/features/user-profile/lib/profileNotice';

const CONFIG = { mass: 1, tension: 200, friction: 18, clamp: true };

const MESSAGES = {
  widgetAdded: t.WIDGET_ADDED_TOAST,
  widgetRemoved: t.WIDGET_REMOVED_TOAST,
  saveFailed: t.USER_SETTINGS_EDIT_PROFILE_GENERIC_ERROR,
  somethingWentWrong: t.SOMETHING_WENT_WRONG,
} satisfies Record<ProfileNoticeKind, unknown>;

const FAILURES: ProfileNoticeKind[] = ['saveFailed', 'somethingWentWrong'];

const renderNotice = (kind: ProfileNoticeKind) => {
  const message = intl.string(MESSAGES[kind]);

  return FAILURES.includes(kind) ? (
    <UserProfileNotice
      type="failure"
      message={message}
      icon={<XLargeIcon size="sm" color="var(--icon-feedback-critical)" />}
    />
  ) : (
    <UserProfileNotice message={message} icon={<CheckmarkLargeIcon size="sm" color="var(--status-positive)" />} />
  );
};

/** Slides in at the top of the user's own profile. */
export const ProfileNotice = () => {
  const notice = useProfileNotice();
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);
  const outside = { opacity: 0, transform: reducedMotion.enabled ? 'translateY(0px)' : 'translateY(-12px)' };

  useEffect(() => {
    if (notice) {
      AccessibilityAnnouncer.announce(intl.string(MESSAGES[notice.kind]));
    }
  }, [notice]);

  const transitions = useTransition(notice, {
    from: outside,
    enter: { opacity: 1, transform: 'translateY(0px)' },
    leave: outside,
    exitBeforeEnter: true,
    config: CONFIG,
  });

  return transitions((style, item) => item && <animated.div style={style}>{renderNotice(item.kind)}</animated.div>);
};
