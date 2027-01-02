import clsx from 'clsx';
import { ArrowLargeLeftIcon, Clickable, tokens, type IconProps } from 'discord-mana';
import { intl, t } from '@discord/i18n';
import type { ComponentType, ReactNode, Ref } from 'react';
import styles from './DiscoveryHeader.module.css';

interface DiscoveryHeaderProps {
  /** The kind of page. With `onBack` there's a button in its place. */
  icon: ComponentType<IconProps<'color'>>;

  onBack?: () => void;

  /** Over the banner of the page. It fills when the page scrolls, by `--discovery-header-fill`. */
  isOverlay?: boolean;

  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export const DiscoveryHeader = ({ icon: Icon, onBack, isOverlay = false, ref, children }: DiscoveryHeaderProps) => (
  <div ref={ref} className={clsx(styles.header, isOverlay ? styles.overlay : styles.solid)}>
    {isOverlay && <div className={styles.fill} />}

    {onBack ? (
      <Clickable className={styles.back} aria-label={intl.string(t.BACK)} onClick={onBack}>
        <ArrowLargeLeftIcon color="currentColor" size="sm" />
      </Clickable>
    ) : (
      <Icon className={styles.icon} color={tokens.colors.TEXT_STRONG} size="md" />
    )}

    {children}
  </div>
);
