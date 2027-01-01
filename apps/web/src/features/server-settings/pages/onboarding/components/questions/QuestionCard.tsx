import type { Guild, OnboardingPrompt } from '@discord/core';
import { intl, t } from '@discord/i18n';
import {
  ChevronSmallDownIcon,
  ChevronSmallUpIcon,
  Clickable,
  FocusRing,
  IconButton,
  Text,
  Tooltip,
  TrashIcon,
} from 'discord-mana';
import { useRef, useState } from 'react';
import { removePrompt } from '@/features/server-settings/pages/onboarding/lib/questionsDraft';
import { DragSource } from '@/features/server-settings/pages/onboarding/components/DragSource';
import { SortableItem, type Sortable } from '@/shared/components/Sortable';
import styles from './QuestionCard.module.css';
import { QuestionFields } from './QuestionFields';

interface QuestionCardProps {
  guild: Guild;
  prompt: OnboardingPrompt;

  /** It's called "Question 1". */
  number: number;

  sortable: Sortable;
  index: number;
  isNarrow: boolean;

  /** Says how many channels it gives to everyone when it's required. */
  showsChannelCount: boolean;
}

/** A question of the server. It can be folded up, and dragged by its top. */
export const QuestionCard = ({ number, sortable, index, ...fields }: QuestionCardProps) => {
  const { guild, prompt } = fields;
  const ref = useRef<HTMLDivElement>(null);
  const [isCollapsed, setCollapsed] = useState(false);

  const name = intl.formatToPlainString(t.ONBOARDING_PROMPT_OPTION_QUESTION_NUMBER, { index: number });
  const Chevron = isCollapsed ? ChevronSmallDownIcon : ChevronSmallUpIcon;

  const buttons = (
    <>
      <Clickable
        className={styles.collapse}
        aria-expanded={!isCollapsed}
        aria-label={name}
        onClick={() => setCollapsed(!isCollapsed)}
      >
        <Chevron size="custom" width={16} height={16} color="currentColor" />
      </Clickable>

      <Tooltip text={intl.string(t.ONBOARDING_PROMPT_DELETE)}>
        <div className={styles.remove}>
          <IconButton
            size="sm"
            variant="icon-only"
            icon={TrashIcon}
            aria-label={intl.string(t.ONBOARDING_PROMPT_DELETE)}
            onClick={() => removePrompt(guild, prompt.id)}
          />
        </div>
      </Tooltip>
    </>
  );

  return (
    <SortableItem sortable={sortable} index={index} isVertical hasOwnSource className={styles.place} aria-label={name}>
      <FocusRing>
        <div ref={ref} className={styles.card} role="group" tabIndex={0}>
          <DragSource
            sortable={sortable}
            index={index}
            itemRef={ref}
            className={styles.handle}
            iconClassName={styles.handleIcon}
          />

          {isCollapsed ? (
            <>
              <Text variant="body-xs/semibold" color="text-muted">
                {name}
              </Text>

              <Text variant="body-lg/semibold" color="text-default">
                {prompt.title}
              </Text>

              {buttons}
            </>
          ) : (
            <QuestionFields {...fields} name={name} buttons={buttons} />
          )}
        </div>
      </FocusRing>
    </SortableItem>
  );
};
