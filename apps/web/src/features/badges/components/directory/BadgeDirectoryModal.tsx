import { splitBadges, type BadgeId } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, CloseButton, Heading, ModalRoot, Spinner, Text, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { useBadges } from '@/features/badges/hooks/useBadges';
import { setBadgeEditorOpen } from '@/features/badges/lib/badgeEditorStore';
import { isFullProfileOpen, openFullProfile } from '@/features/user-profile';
import { useCurrentUser, useUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { BadgeDetails } from './BadgeDetails';
import styles from './BadgeDirectoryModal.module.css';
import { BadgeList } from './BadgeList';

interface BadgeDirectoryModalProps extends ModalRenderProps {
  /** The user's own badges when it's missing. */
  userId?: string;

  /** The badge to start with. */
  badgeId?: BadgeId;
}

/** All of Discord's badges, with one of them next to the list. */
export const BadgeDirectoryModal = ({
  userId,
  badgeId: initialBadgeId,
  onClose,
  transitionState,
}: BadgeDirectoryModalProps) => {
  const currentUser = useCurrentUser();
  const ownId = currentUser?.id;
  const [shownId, setShownId] = useState(userId ?? ownId);
  const [selectedId, setSelectedId] = useState(initialBadgeId);

  const shown = useBadges(shownId);
  const own = useBadges(ownId);
  const user = useUser(shownId);

  const isOwn = shownId === ownId;
  const { owned, earnable } = splitBadges(shown.badges);
  const findBadge = (badges: typeof own.badges, id = selectedId) => badges.find(({ badge_id }) => badge_id === id);
  const badge = findBadge(shown.badges) ?? owned[0] ?? (isOwn ? earnable[0] : undefined);
  const hasFailed = !shown.value && shown.error !== undefined && !shown.isLoading;
  const isLoading = !shown.value && !hasFailed;

  const showOwn = () => {
    setSelectedId(undefined);
    setShownId(ownId);
  };

  const customize = () => {
    void onClose();
    setBadgeEditorOpen(true);

    if (currentUser && !isFullProfileOpen(currentUser.id)) {
      openFullProfile(currentUser);
    }
  };

  return (
    <ModalRoot
      transitionState={transitionState}
      size="dynamic"
      hideShadow
      aria-label={intl.string(t.BADGE_DIRECTORY_MODAL_LABEL)}
      className={styles.root}
    >
      <div className={styles.content}>
        {!badge && (
          <div className={styles.close}>
            <CloseButton size="sm" onClick={() => void onClose()} />
          </div>
        )}

        {isLoading && (
          <div className={styles.loading}>
            <Spinner />
          </div>
        )}

        {hasFailed && (
          <div className={styles.error}>
            <Heading variant="heading-lg/semibold" color="text-strong">
              {intl.string(t.GENERIC_ERROR_TITLE)}
            </Heading>

            <Text variant="body-sm/medium" color="text-subtle" className={styles.errorText}>
              {intl.string(t.GENERIC_ERROR_BODY)}
            </Text>

            <Button
              variant="primary"
              size="sm"
              text={intl.string(t.TRY_AGAIN)}
              onClick={() => void client.badges.load(shownId)}
            />
          </div>
        )}

        {shown.value && (
          <BadgeList
            user={isOwn ? undefined : user}
            owned={owned}
            earnable={isOwn ? earnable : []}
            selectedId={badge?.badge_id}
            onSelect={setSelectedId}
            onShowOwn={showOwn}
            onCustomize={customize}
          />
        )}

        {badge && (
          <BadgeDetails
            key={shownId}
            badge={badge}
            ownBadge={findBadge(own.badges, badge.badge_id)}
            owner={isOwn ? undefined : user}
            onClose={() => void onClose()}
            onShowOwn={showOwn}
          />
        )}
      </div>
    </ModalRoot>
  );
};
