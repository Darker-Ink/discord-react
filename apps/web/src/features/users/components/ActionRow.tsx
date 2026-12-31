import { Button, Text, type ButtonProps, type TextVariant } from 'discord-mana';
import styles from './ActionRow.module.css';

interface ActionRowProps extends Pick<ButtonProps, 'disabled' | 'variant' | 'icon'> {
  title: string;
  titleVariant?: TextVariant;
  description: string;
  buttonText: string;
  onClick: () => void;
}

/** Something to do, with what it does next to its button. */
export const ActionRow = ({
  title,
  titleVariant = 'body-md/semibold',
  description,
  buttonText,
  variant = 'secondary',
  ...button
}: ActionRowProps) => (
  <div className={styles.row}>
    <div className={styles.text}>
      <Text variant={titleVariant} color="text-strong">
        {title}
      </Text>

      <Text variant="body-xs/medium" color="text-subtle">
        {description}
      </Text>
    </div>

    <Button {...button} size="sm" variant={variant} text={buttonText} />
  </div>
);
