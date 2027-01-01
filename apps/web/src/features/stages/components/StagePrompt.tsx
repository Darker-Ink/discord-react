import { intl, t } from '@discord/i18n';
import { CalendarIcon, MicrophoneIcon, StageIcon } from 'discord-mana';
import { PromptCard } from '@/shared/components/PromptCard';

const PROMPTS = {
  start: { Icon: StageIcon, title: t.STAGE_CHANNEL_START_TITLE, description: t.STAGE_CHANNEL_START_SUBTITLE },
  plan: { Icon: CalendarIcon, title: t.SCHEDULE_EVENT, description: t.SCHEDULE_EVENT_DESCRIPTION },

  continue: {
    Icon: MicrophoneIcon,
    title: t.STAGE_CONTINUE_PROMPT_TITLE,
    description: t.STAGE_CONTINUE_PROMPT_SUBTITLE,
  },
};

interface StagePromptProps {
  kind: keyof typeof PROMPTS;

  /** It pulsates. */
  isHighlighted?: boolean;

  onClick: () => void;
  className?: string;
}

/** Something that a moderator can do with a stage that didn't start yet. */
export const StagePrompt = ({ kind, ...props }: StagePromptProps) => {
  const { Icon, title, description } = PROMPTS[kind];

  return <PromptCard {...props} Icon={Icon} title={intl.string(title)} description={intl.string(description)} />;
};
