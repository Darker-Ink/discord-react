import { intl, t } from '@discord/i18n';
import {
  ArrowSmallRightIcon,
  Button,
  CheckmarkLargeIcon,
  CircleErrorIcon,
  Heading,
  Text,
  type MenuIconComponent,
} from 'discord-mana';
import type { ReactNode } from 'react';
import styles from './PartRow.module.css';

export type PartStatus = 'none' | 'good' | 'warning' | 'required';

interface PartRowProps {
  icon: MenuIconComponent;
  title: string;
  description: ReactNode;

  /** There's something in it already. */
  hasStarted: boolean;

  status: PartStatus;
  onEdit: () => void;

  /** Before the button. */
  children?: ReactNode;
}

const STATUSES = {
  good: { Icon: CheckmarkLargeIcon, label: t.DEFAULT_CHANNELS_GOOD, color: 'status-positive', className: styles.good },

  warning: {
    Icon: CircleErrorIcon,
    label: t.ONBOARDING_PROMPTS_WARNING,
    color: 'text-feedback-warning',
    className: styles.warning,
  },

  required: {
    Icon: CircleErrorIcon,
    label: t.REQUIRED,
    color: 'text-feedback-critical',
    className: styles.required,
  },
} as const;

const Status = ({ status }: { status: Exclude<PartStatus, 'none'> }) => {
  const { Icon, label, color, className } = STATUSES[status];

  return (
    <>
      <Icon className={className} size="xs" color="currentColor" />

      <Text className={styles.status} variant="body-xs/semibold" color={color}>
        {intl.string(label)}
      </Text>
    </>
  );
};

/** One of the parts of onboarding, with how far it is. */
export const PartRow = ({ icon: Icon, title, description, hasStarted, status, onEdit, children }: PartRowProps) => (
  <div className={styles.part}>
    <div className={styles.start}>
      <div className={styles.icon}>
        <Icon size="md" color="currentColor" />
      </div>

      <div className={styles.texts}>
        <Heading variant="heading-sm/semibold">{title}</Heading>

        <Text
          variant="body-xs/normal"
          color={hasStarted && status === 'required' ? 'text-feedback-critical' : 'text-default'}
        >
          {description}
        </Text>
      </div>
    </div>

    <div className={styles.end}>
      {status !== 'none' && <Status status={status} />}
      {children}

      <div className={styles.button}>
        <Button
          size="sm"
          variant="secondary"
          icon={hasStarted ? undefined : ArrowSmallRightIcon}
          iconPosition="end"
          text={intl.string(hasStarted ? t.EDIT : t.GUILD_ONBOARDING_SETUP_REVIEW_SET_UP)}
          onClick={onEdit}
        />
      </div>
    </div>
  </div>
);
