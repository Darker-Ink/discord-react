import clsx from 'clsx';
import { ChevronSmallRightIcon, Clickable, CloseButton, Heading, Text, type MenuIconComponent } from 'discord-mana';
import styles from './PromptCard.module.css';

interface PromptCardProps {
  Icon: MenuIconComponent;
  title: string;
  description: string;

  /** After the description, like how many people are interested. */
  note?: string;

  /** It pulsates. */
  isHighlighted?: boolean;

  onClick: () => void;

  /** Gives it a button to close it. */
  onDismiss?: () => void;

  className?: string;
}

/** Something that the user can do in a call or stage, over its buttons. */
export const PromptCard = ({
  Icon,
  title,
  description,
  note,
  isHighlighted = false,
  onClick,
  onDismiss,
  className,
}: PromptCardProps) => (
  <Clickable className={clsx(styles.card, isHighlighted && styles.highlighted, className)} onClick={onClick}>
    <div className={styles.icon}>
      <Icon size="custom" width={20} height={20} color="currentColor" />
    </div>

    <div className={styles.text}>
      <Heading variant="heading-sm/semibold" color="text-strong">
        {title}
      </Heading>

      <Text className={styles.description} variant="body-xs/normal" color="text-strong">
        {description}
        {note && <span className={styles.note}>{note}</span>}
      </Text>
    </div>

    {onDismiss ? (
      <div className={styles.end}>
        <CloseButton
          size="xs"
          onClick={(event) => {
            event.stopPropagation();
            onDismiss();
          }}
        />
      </div>
    ) : (
      <ChevronSmallRightIcon className={styles.end} size="xs" color="currentColor" />
    )}
  </Clickable>
);
