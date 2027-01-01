import { moveBadge } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { Button, Heading, Text, useFocusLock } from 'discord-mana';
import { useId, useLayoutEffect, useRef, type RefObject } from 'react';
import { useOwnBadges } from '@/features/badges/hooks/useOwnBadges';
import { openBadgeDirectory } from '@/features/badges/lib/openBadgeDirectory';
import { SortableHandle, SortableItem, useSortable } from '@/shared/components/Sortable';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { client } from '@/shared/lib/client';
import { BadgeTile } from './BadgeTile';
import styles from './BadgeEditor.module.css';

interface BadgeEditorProps {
  onClose: () => void;

  /** Gets the focus back. */
  returnFocusRef: RefObject<HTMLElement | null>;
}

/** Hides badges of the user's profile, and with Nitro puts them in another order. Saving is up to the profile. */
export const BadgeEditor = ({ onClose, returnFocusRef }: BadgeEditorProps) => {
  const headingId = useId();
  const popoutRef = useRef<HTMLDivElement>(null);
  const { isLoaded, fixed, shown, hidden } = useOwnBadges();
  const canReorder = useNitroFeature('profileCustomization');

  const sortable = useSortable({
    count: shown.length,
    onMove: (from, to) => client.badges.edit((draft) => moveBadge(draft, from, to)),
  });

  const count = fixed.length + shown.length + hidden.length;
  const isEmpty = isLoaded && count === 0;

  useFocusLock(popoutRef, { returnRef: returnFocusRef });
  useLayoutEffect(() => popoutRef.current?.focus(), []);

  const viewBadges = () => {
    onClose();
    openBadgeDirectory();
  };

  return (
    <div
      ref={popoutRef}
      role="dialog"
      tabIndex={-1}
      aria-labelledby={headingId}
      className={clsx(styles.popout, isEmpty && styles.emptyPopout)}
    >
      <div className={styles.header}>
        <Heading id={headingId} variant="heading-sm/semibold" color="text-strong">
          {intl.string(t.BADGE_CUSTOMIZATION_POPOUT_TITLE)}
        </Heading>

        {!isEmpty && (
          <Text variant="body-xs/normal" color="text-subtle">
            {intl.string(
              canReorder ? t.BADGE_CUSTOMIZATION_POPOUT_SUBTITLE : t.BADGE_CUSTOMIZATION_POPOUT_SUBTITLE_HIDE_ONLY,
            )}
          </Text>
        )}
      </div>

      {isEmpty && (
        <Text variant="body-xs/normal" color="text-subtle" className={styles.empty}>
          {intl.string(t.BADGE_CUSTOMIZATION_POPOUT_NO_BADGES)}
        </Text>
      )}

      {count > 0 && (
        <div
          role="group"
          aria-label={intl.string(t.PROFILE_USER_BADGES)}
          className={clsx(styles.grid, sortable.isDragging && styles.dragging)}
          {...(canReorder && sortable.listProps)}
        >
          {fixed.map((badge, index) => (
            <BadgeTile key={badge.badge_id} badge={badge} position={index + 1} onClosePopout={onClose} />
          ))}

          {shown.map((badge, index) => {
            const position = fixed.length + index + 1;
            const names = { position, badgeName: badge.name };

            const tile = (
              <BadgeTile
                badge={badge}
                position={position}
                order={{ index, count: shown.length }}
                onClosePopout={onClose}
              />
            );

            return canReorder ? (
              <SortableItem
                key={badge.badge_id}
                sortable={sortable}
                index={index}
                className={styles.sortable}
                aria-label={intl.formatToPlainString(t.BADGE_CUSTOMIZATION_DROP_TARGET_A11Y_LABEL, names)}
              >
                {tile}

                <SortableHandle
                  sortable={sortable}
                  index={index}
                  className={styles.handle}
                  label={intl.formatToPlainString(t.BADGE_CUSTOMIZATION_DRAG_BADGE_A11Y_LABEL, names)}
                />
              </SortableItem>
            ) : (
              <BadgeTile key={badge.badge_id} badge={badge} position={position} onClosePopout={onClose} />
            );
          })}

          {hidden.map((badge, index) => (
            <BadgeTile
              key={badge.badge_id}
              badge={badge}
              position={fixed.length + shown.length + index + 1}
              onClosePopout={onClose}
            />
          ))}
        </div>
      )}

      <Button
        variant="secondary"
        size="sm"
        fullWidth
        text={intl.string(t.BADGE_CUSTOMIZATION_POPOUT_VIEW_BADGES)}
        onClick={viewBadges}
      />
    </div>
  );
};
