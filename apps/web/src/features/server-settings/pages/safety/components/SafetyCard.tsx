import { clsx } from 'clsx';
import { Clickable } from 'discord-mana';
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import styles from './SafetyCard.module.css';

interface SafetyCardProps extends HTMLAttributes<HTMLElement> {
  isDisabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** One thing of a part of the safety page. */
export const SafetyCard = ({ isDisabled, onClick, children, ref, ...props }: SafetyCardProps) => {
  const className = clsx(styles.card, isDisabled && styles.disabled);

  return onClick ? (
    <Clickable className={className} onClick={onClick}>
      {children}
    </Clickable>
  ) : (
    <div ref={ref} {...props} className={className}>
      {children}
    </div>
  );
};
