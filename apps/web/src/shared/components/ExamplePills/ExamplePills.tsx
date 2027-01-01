import clsx from 'clsx';
import { Clickable, Heading, Text, Tooltip } from 'discord-mana';
import styles from './ExamplePills.module.css';

export interface ExamplePill {
  text: string;
  onClick: () => void;
}

interface ExamplePillsProps {
  title?: string;
  pills: ExamplePill[];

  /** For ones in a box that has a background of its own. */
  isOnPanel?: boolean;

  isDisabled?: boolean;

  /** Shown over them, like why they're disabled. */
  tooltip?: string | null;
}

/** Suggestions to add with a click. */
export const ExamplePills = ({
  title,
  pills,
  isOnPanel = false,
  isDisabled = false,
  tooltip = null,
}: ExamplePillsProps) => (
  <>
    {title !== undefined && (
      <Heading className={styles.title} variant="body-xs/semibold" color="text-muted">
        {title}
      </Heading>
    )}

    <div className={styles.pills}>
      {pills.map(({ text, onClick }) => (
        <Tooltip key={text} text={tooltip}>
          <Clickable
            className={clsx(styles.pill, isOnPanel && styles.onPanel, isDisabled && styles.disabled)}
            aria-disabled={isDisabled}
            onClick={isDisabled ? undefined : onClick}
          >
            <Text tag="span" variant="body-sm/medium" color="interactive-text-default">
              {text}
            </Text>
          </Clickable>
        </Tooltip>
      ))}
    </div>
  </>
);
