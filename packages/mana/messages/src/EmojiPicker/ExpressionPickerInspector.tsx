import type { ReactNode } from 'react';
import clsx from 'clsx';
import { Text } from '@discord-mana/components';
import { StarIcon } from '@discord-mana/icons';
import styles from './ExpressionPickerInspector.module.css';

export interface ExpressionPickerInspectorProps {
  className?: string;
  graphicPrimary?: ReactNode;
  graphicSecondary?: ReactNode;
  titlePrimary?: ReactNode;
  titleSecondary?: ReactNode;

  /** Names the star in front of the title. Without it there's no star. */
  favoriteLabel?: string;
}

/** The bar under the expression pickers' lists that names the hovered (or focused) expression. */
export const ExpressionPickerInspector = ({
  className,
  graphicPrimary,
  graphicSecondary,
  titlePrimary,
  titleSecondary,
  favoriteLabel,
}: ExpressionPickerInspectorProps) => (
  <div className={clsx(styles.inspector, className)}>
    <div className={styles.graphicPrimary} aria-hidden>
      {graphicPrimary}
    </div>
    <div className={styles.textWrapper}>
      <Text className={styles.titlePrimary} variant="body-md/semibold">
        {favoriteLabel != null && (
          <StarIcon
            size="custom"
            width={15}
            height={15}
            color="currentColor"
            className={styles.favorite}
            aria-label={favoriteLabel}
          />
        )}
        {titlePrimary}
      </Text>
      {titleSecondary != null && (
        <Text className={styles.titleSecondary} variant="body-xs/normal">
          {titleSecondary}
        </Text>
      )}
    </div>
    {graphicSecondary != null && (
      <div className={styles.graphicSecondary} aria-hidden>
        {graphicSecondary}
      </div>
    )}
  </div>
);

ExpressionPickerInspector.displayName = 'ExpressionPickerInspector';
