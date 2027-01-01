import { clsx } from 'clsx';
import { Button, Card, ChevronLargeRightIcon, ChevronSmallRightIcon, Clickable, Stack, Text } from 'discord-mana';
import { IntegrationInfo, type IntegrationInfoProps } from './IntegrationInfo';
import styles from './IntegrationRow.module.css';

interface IntegrationRowProps extends IntegrationInfoProps {
  /** There's nothing behind it yet, so it has a button to change that. */
  isEmpty?: boolean;

  /** On the button, or next to the arrow. */
  buttonText?: string;

  isDisabled?: boolean;
  onClick: () => void;
}

/** Something in the overview, which leads to its own section. */
export const IntegrationRow = ({ isEmpty = false, buttonText, isDisabled, onClick, ...info }: IntegrationRowProps) => {
  if (isEmpty) {
    return (
      <Card className={styles.row}>
        <Stack direction="horizontal" align="center">
          <IntegrationInfo {...info} />
          <Button size="sm" text={buttonText} disabled={isDisabled} onClick={onClick} />
        </Stack>
      </Card>
    );
  }

  return (
    <Clickable onClick={onClick}>
      <Card className={clsx(styles.row, styles.isLink)}>
        <Stack direction="horizontal" align="center">
          <IntegrationInfo {...info} />

          {buttonText ? (
            <Stack direction="horizontal" align="center" fullWidth={false}>
              <Text variant="body-sm/normal">{buttonText}</Text>

              <ChevronSmallRightIcon
                size="custom"
                width={10}
                height={10}
                color="currentColor"
                className={styles.arrow}
              />
            </Stack>
          ) : (
            <ChevronLargeRightIcon size="xs" />
          )}
        </Stack>
      </Card>
    </Clickable>
  );
};
