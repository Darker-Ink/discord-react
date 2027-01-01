import type { Badge } from '@discord/core';
import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { EyeSlashIcon, FocusRing, MoreHorizontalIcon } from 'discord-mana';
import { useContextMenu } from '@/shared/hooks/useContextMenu';
import { BadgeMenu } from './BadgeMenu';
import styles from './BadgeTile.module.css';

interface BadgeTileProps {
  badge: Badge;

  /** Among all of them, from 1. */
  position: number;

  /** Where it is among the ones that can be moved. */
  order?: { index: number; count: number };

  onClosePopout: () => void;
}

export const BadgeTile = ({ badge, position, order, onClosePopout }: BadgeTileProps) => {
  const isHidden = badge.hidden === true;

  const { openContextMenu, contextMenu } = useContextMenu(({ onClose }) => (
    <BadgeMenu badge={badge} order={order} onClose={onClose} onClosePopout={onClosePopout} />
  ));

  return (
    <>
      <div className={clsx(styles.tile, contextMenu && styles.active)} onContextMenu={openContextMenu}>
        <div className={styles.face}>
          {badge.simple_icon_url && (
            <img
              src={badge.simple_icon_url}
              alt=""
              aria-hidden
              draggable={false}
              className={clsx(styles.icon, isHidden && styles.hiddenIcon)}
            />
          )}
        </div>

        {isHidden && (
          <div className={styles.hiddenMark} aria-hidden>
            <EyeSlashIcon size="refresh_sm" color="currentColor" />
          </div>
        )}

        <FocusRing>
          <button
            type="button"
            className={styles.more}
            aria-haspopup="menu"
            aria-expanded={contextMenu !== null}
            aria-label={intl.formatToPlainString(
              isHidden ? t.BADGE_CUSTOMIZATION_HIDDEN_BADGE_MORE_OPTIONS : t.BADGE_CUSTOMIZATION_BADGE_MORE_OPTIONS,
              { badgeName: badge.name, position },
            )}
            onClick={openContextMenu}
          >
            <MoreHorizontalIcon size="xs" color="currentColor" />
          </button>
        </FocusRing>
      </div>

      {contextMenu}
    </>
  );
};
