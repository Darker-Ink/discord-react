import { AgeCheckMethod, type AgeCheckOption } from '@discord/core';
import clsx from 'clsx';
import {
  ChevronSmallRightIcon,
  Clickable,
  CreditCardIcon,
  GoogleNeutralIcon,
  IdCardIcon,
  KeyIcon,
  Spinner,
  SpinnerTypes,
  Text,
  UnknownGameIcon,
  VideoSelfieIcon,
  type IconProps,
} from 'discord-mana';
import type { ComponentType } from 'react';
import styles from './AgeCheckOptionRow.module.css';

const ICONS: Record<number, ComponentType<IconProps<'color'>> | undefined> = {
  [AgeCheckMethod.VideoSelfie]: VideoSelfieIcon,
  [AgeCheckMethod.Id]: IdCardIcon,
  [AgeCheckMethod.GoogleWallet]: GoogleNeutralIcon,
  [AgeCheckMethod.CreditCard]: CreditCardIcon,
  [AgeCheckMethod.AgeKey]: KeyIcon,
};

const OptionIcon = ({ method, icon }: AgeCheckOption) => {
  const Icon = ICONS[method];

  if (Icon || !icon) {
    return Icon ? <Icon size="md" color="currentColor" /> : <UnknownGameIcon size="md" color="currentColor" />;
  }

  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      {icon.paths.map(({ d, fill_rule: fillRule }) => (
        <path key={d} d={d} fillRule={fillRule as 'evenodd'} clipRule={fillRule as 'evenodd'} />
      ))}
    </svg>
  );
};

interface AgeCheckOptionRowProps {
  option: AgeCheckOption;
  isStarting: boolean;
  isDisabled: boolean;
  onClick: () => void;
}

/** One way to do an age check. Discord sends the texts. */
export const AgeCheckOptionRow = ({ option, isStarting, isDisabled, onClick }: AgeCheckOptionRowProps) => (
  <Clickable
    className={clsx(styles.row, isDisabled && styles.disabled)}
    aria-busy={isStarting}
    aria-disabled={isDisabled}
    onClick={isDisabled ? undefined : onClick}
  >
    <div className={styles.icon}>
      <OptionIcon {...option} />
    </div>

    <div className={styles.text}>
      <Text variant="body-md/normal" color="text-strong">
        {option.title}
      </Text>

      <Text variant="body-sm/normal" color="text-muted">
        {option.description}
      </Text>

      {option.provided_by && (
        <Text className={styles.vendor} variant="body-sm/normal" color="text-muted">
          {option.provided_by}
        </Text>
      )}
    </div>

    {isStarting ? (
      <Spinner className={styles.end} type={SpinnerTypes.SPINNING_CIRCLE_SIMPLE} />
    ) : (
      <ChevronSmallRightIcon className={styles.end} size="refresh_sm" color="currentColor" />
    )}
  </Clickable>
);
