import { useId, type ReactNode } from 'react';
import clsx from 'clsx';
import type { IconProps } from '@discord-mana/icons';
import badgeStyles from './ActivityBadges.module.css';
import styles from './ActivityCard.module.css';
import {
  ActivityBadge,
  ActivityImageView,
  ActivityMenu,
  ActivityText,
  CardFrame,
  type ActivityImage,
} from './UserProfileActivityCard';

/** A small fact under the title, like how long ago it was. */
export interface RecentActivityFact {
  icon: (props: IconProps<'color'>) => ReactNode;
  text: string;
  a11yText?: string;
}

export interface RecentActivityCardProps {
  title: string;
  subtitle?: string;
  /** Without one it's the icon of an unknown game. */
  image?: ActivityImage;
  isPoster?: boolean;
  facts: RecentActivityFact[];
  onClickTitle?: () => void;
  onClickSubtitle?: () => void;
  onClickImage?: () => void;
  /** Items of the card's menu, which isn't there without any. */
  menuItems?: ReactNode[];
  className?: string;
}

/** Something that someone did in the last weeks: a game, a show or music. */
export const RecentActivityCard = ({
  title,
  subtitle,
  image,
  isPoster,
  facts,
  onClickTitle,
  onClickSubtitle,
  onClickImage,
  menuItems = [],
  className,
}: RecentActivityCardProps) => {
  const titleId = useId();
  return (
    <CardFrame labelledBy={titleId} className={className}>
      {menuItems.length > 0 && (
        <div className={clsx(styles.headerContextMenu, styles.absolute)}>
          <ActivityMenu>{menuItems}</ActivityMenu>
        </div>
      )}
      <div className={styles.body}>
        <div className={styles.content}>
          <ActivityImageView
            image={image}
            size={60}
            isPoster={isPoster}
            className={onClickImage != null ? styles.clickableImage : styles.image}
            onClick={onClickImage}
          />
          <div className={styles.details}>
            <div>
              <ActivityText heading variant="heading-xs/semibold" id={titleId} text={title} onClick={onClickTitle} />
              <ActivityText variant="body-xs/normal" text={subtitle} onClick={onClickSubtitle} />
            </div>
            <div className={clsx(badgeStyles.badgesContainer, styles.badges)}>
              {facts.map(({ icon, text, a11yText }) => (
                <ActivityBadge key={text} icon={icon} a11yText={a11yText}>
                  {text}
                </ActivityBadge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </CardFrame>
  );
};

RecentActivityCard.displayName = 'RecentActivityCard';
