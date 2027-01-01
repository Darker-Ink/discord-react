import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { CalendarIcon, ChevronSmallRightIcon, Clickable, Heading, MicrophoneIcon, StageIcon, Text } from 'discord-mana';
import styles from './PromptCard.module.css';

const CARDS = {
  start: { Icon: StageIcon, title: t.STAGE_CHANNEL_START_TITLE, description: t.STAGE_CHANNEL_START_SUBTITLE },
  plan: { Icon: CalendarIcon, title: t.SCHEDULE_EVENT, description: t.SCHEDULE_EVENT_DESCRIPTION },

  continue: {
    Icon: MicrophoneIcon,
    title: t.STAGE_CONTINUE_PROMPT_TITLE,
    description: t.STAGE_CONTINUE_PROMPT_SUBTITLE,
  },
};

interface PromptCardProps {
  kind: keyof typeof CARDS;

  /** It pulsates. */
  isHighlighted?: boolean;

  onClick: () => void;
  className?: string;
}

/** Something that a moderator can do with a stage that didn't start yet. */
export const PromptCard = ({ kind, isHighlighted = false, onClick, className }: PromptCardProps) => {
  const { Icon, title, description } = CARDS[kind];

  return (
    <Clickable className={clsx(styles.card, isHighlighted && styles.highlighted, className)} onClick={onClick}>
      <div className={styles.icon}>
        <Icon size="custom" width={20} height={20} color="currentColor" />
      </div>

      <div className={styles.text}>
        <Heading variant="heading-sm/semibold" color="text-strong">
          {intl.string(title)}
        </Heading>

        <Text className={styles.description} variant="body-xs/normal" color="text-strong">
          {intl.string(description)}
        </Text>
      </div>

      <ChevronSmallRightIcon className={styles.arrow} size="xs" color="currentColor" />
    </Clickable>
  );
};
