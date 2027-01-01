import { IconButton, Tooltip, type IconButtonProps } from 'discord-mana';

interface CardButtonProps extends Pick<IconButtonProps, 'icon' | 'disabled' | 'onClick' | 'buttonRef'> {
  label: string;
}

/** One of the buttons at the top of a card. */
export const CardButton = ({ label, ...props }: CardButtonProps) => (
  <Tooltip text={label} ariaHidden>
    <IconButton variant="secondary" size="sm" aria-label={label} {...props} />
  </Tooltip>
);
