import { Checkbox, Clickable, Heading, Text, Tooltip, type IconProps } from 'discord-mana';
import { useId, type ComponentType, type ReactNode } from 'react';
import styles from './RuleOption.module.css';

interface RuleOptionProps {
  icon: ComponentType<IconProps<'color'>>;
  title: string;
  description: string;

  /** Under the description. */
  children?: ReactNode;

  /** At the end. */
  control: ReactNode;

  /** With a bit of space over the description. */
  isSpacedOut?: boolean;

  titleId?: string;
  descriptionId?: string;
}

/** A row of a step, with an icon in front. */
export const RuleOption = ({
  icon: Icon,
  title,
  description,
  children,
  control,
  isSpacedOut,
  titleId,
  descriptionId,
}: RuleOptionProps) => (
  <div className={styles.row}>
    <div className={styles.icon}>
      <Icon color="currentColor" />
    </div>

    <div className={styles.text}>
      <Heading variant="heading-xs/semibold" id={titleId}>
        {title}
      </Heading>

      <Text
        className={isSpacedOut ? styles.spacedOut : undefined}
        variant="body-xs/medium"
        color="interactive-text-default"
        id={descriptionId}
      >
        {description}
      </Text>

      {children}
    </div>

    {control}
  </div>
);

interface CheckboxRowProps extends Omit<RuleOptionProps, 'control' | 'titleId' | 'descriptionId'> {
  isChecked: boolean;
  isDisabled?: boolean;

  /** Why it's disabled. */
  tooltip?: ReactNode;

  onToggle: () => void;
}

/** One that can be turned on. */
export const CheckboxRow = ({ isChecked, isDisabled = false, tooltip, onToggle, ...props }: CheckboxRowProps) => {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <RuleOption
      {...props}
      titleId={titleId}
      descriptionId={descriptionId}
      control={
        <Tooltip __unsupportedReactNodeAsText={tooltip}>
          <div>
            <Clickable
              role="checkbox"
              aria-checked={isChecked}
              aria-disabled={isDisabled}
              aria-labelledby={titleId}
              aria-describedby={descriptionId}
              onClick={isDisabled ? undefined : onToggle}
            >
              <Checkbox displayOnly checked={isChecked} disabled={isDisabled} />
            </Clickable>
          </div>
        </Tooltip>
      }
    />
  );
};
