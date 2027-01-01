import clsx from 'clsx';
import { Badge, BoostGemIcon, ClickableContainer, Heading, Text } from 'discord-mana';
import type { ReactNode } from 'react';
import { getCostText } from '@/features/boosts/lib/powerupText';
import type { StatusLine } from '@/features/boosts/lib/powerupStatus';
import styles from './PowerupCard.module.css';
import { StatusText } from './StatusText';

interface PowerupCardProps {
  title: string;

  /** The server has it. */
  isOn: boolean;

  status: StatusLine | null;

  /** How many boosts it takes. Without it, only the status shows. */
  cost?: number;

  /** It's only the cheapest of several. */
  isMinimumCost?: boolean;

  isBeta?: boolean;

  /** Above the title. */
  picture: ReactNode;

  /** Takes the place of the cost while the mouse is over the card. */
  actions?: ReactNode;

  className?: string;
  onClick: () => void;
  onHover?: (isHovered: boolean) => void;
  children: ReactNode;
}

/** A level or a perk that a server can get for its boosts. */
export const PowerupCard = ({
  title,
  isOn,
  status,
  cost,
  isMinimumCost,
  isBeta,
  picture,
  actions,
  className,
  onClick,
  onHover,
  children,
}: PowerupCardProps) => (
  <div className={styles.frame}>
    <ClickableContainer
      aria-label={title}
      className={clsx(styles.card, { [styles.on]: isOn, [styles.ending]: status?.isEnding }, className)}
      onClick={onClick}
      onMouseOver={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
    >
      {picture}

      <div className={styles.content}>
        <div>
          <Heading className={styles.title} variant="heading-sm/semibold" color={isOn ? 'text-default' : 'text-muted'}>
            {title}
          </Heading>

          {children}
        </div>

        {(cost !== undefined || status) && (
          <div className={clsx(styles.footer, cost === undefined && styles.onlyStatus)}>
            {cost !== undefined && (
              <div className={styles.line}>
                <BoostGemIcon size="sm" color="var(--guild-boosting-pink-refresh)" />

                <Text tag="div" className={styles.cost} variant="heading-sm/semibold" color="text-subtle">
                  {getCostText(cost, isMinimumCost)}
                </Text>
              </div>
            )}

            {status && <StatusText {...status} />}
          </div>
        )}
      </div>

      {actions && <div className={styles.actions}>{actions}</div>}

      {isBeta && (
        <div className={styles.badge}>
          <Badge type="beta" variant="primary" />
        </div>
      )}
    </ClickableContainer>
  </div>
);
