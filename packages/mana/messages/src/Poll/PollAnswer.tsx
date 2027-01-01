import { useState, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { Clickable, HiddenVisually, Text } from '@discord-mana/components';
import { CheckmarkLargeIcon, CircleCheckIcon } from '@discord-mana/icons';
import { Emoji } from '../Emoji/Emoji';
import type { APIPollMedia } from '../Message/types';
import { usePollI18n } from './pollI18n';
import styles from './PollAnswer.module.css';

/** An answer's emoji, at the client's size. */
export const PollAnswerEmoji = ({ emoji }: { emoji: NonNullable<APIPollMedia['emoji']> }) => (
  <Emoji
    className={styles.emoji}
    emojiId={emoji.id ?? undefined}
    emojiName={emoji.name ?? undefined}
    animated={emoji.animated === true}
  />
);

const Checkbox = ({ selected }: { selected: boolean }) => (
  <div className={clsx(styles.checkbox, selected && styles.checked)} aria-hidden="true">
    {selected && <CheckmarkLargeIcon size="custom" width={17} height={17} color="var(--white)" />}
  </div>
);

const Radio = ({ selected }: { selected: boolean }) => (
  <svg
    className={clsx(styles.selectionIcon, selected && styles.selectedRadio)}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
    {selected && <circle cx="12" cy="12" r="5" fill="currentColor" />}
  </svg>
);

/** What shows whether an answer is picked: a radio, or a checkbox when several can be. */
export const PollSelectionIcon = ({ multiple, selected = false }: { multiple: boolean; selected?: boolean }) =>
  multiple ? <Checkbox selected={selected} /> : <Radio selected={selected} />;

const getVotedIconColors = (isExpired: boolean, isWinner: boolean) => {
  if (!isExpired) return { color: 'var(--brand-500)', secondaryColor: 'var(--white)' };
  return isWinner
    ? { color: 'var(--control-connected-background-default)', secondaryColor: 'var(--white)' }
    : { color: 'var(--icon-strong)', secondaryColor: 'var(--background-mod-muted)' };
};

export interface PollAnswerResult {
  count: number;
  percentage: number;
  /** The viewer voted for it. */
  voted: boolean;
  /** Has the most votes of a poll that ended. */
  isWinner: boolean;
}

export interface PollAnswerProps {
  text: ReactNode;
  /** Before the text, like its emoji. */
  start?: ReactNode;
  /** In place of the radio or checkbox. */
  end?: ReactNode;
  multiple: boolean;
  isExpired: boolean;
  selected: boolean;
  /** Can be reached with Tab: one of a poll's radios. */
  focusable: boolean;
  /** Its votes, once they show. */
  result: PollAnswerResult | null;
  onSelect?: () => void;
  /** Shows who voted for it, once its votes show. */
  onShowVotes?: () => void;
}

/** One answer of a poll: something to pick, or how many voted for it. */
export const PollAnswer = ({
  text,
  start,
  end,
  multiple,
  isExpired,
  selected,
  focusable,
  result,
  onSelect,
  onShowVotes,
}: PollAnswerProps) => {
  const i18n = usePollI18n();
  // The bars grow when the results show after a vote, but not in polls that already had them.
  const [hadResult] = useState(result != null);
  const canPick = onSelect != null && result == null;
  const content = (
    <div className={clsx(styles.answerInner, canPick && styles.currentlyVoting, selected && styles.selected)}>
      {result != null && (
        <span
          className={clsx(styles.votePercentageBar, !hadResult && styles.growing)}
          style={{ width: `${result.percentage}%` }}
          aria-hidden="true"
        />
      )}
      {start}
      <Text variant="body-sm/semibold" color="none" className={styles.label} scaleFontToUserSetting>
        {text}
      </Text>
      {result?.voted && <HiddenVisually>{i18n.VOTED_FOR_ANSWER}</HiddenVisually>}
      {result != null && (
        <div className={styles.votesData}>
          <Text variant="body-xs/semibold" color="none" scaleFontToUserSetting>
            {i18n.VOTES(result.count)}
          </Text>
          <Text variant="body-md/semibold" color="none" scaleFontToUserSetting>
            {`${result.percentage}%`}
          </Text>
        </div>
      )}
      {result == null && (end ?? <PollSelectionIcon multiple={multiple} selected={selected} />)}
      {result?.voted && (
        <CircleCheckIcon
          size="custom"
          width={24}
          height={24}
          className={styles.selectionIcon}
          {...getVotedIconColors(isExpired, result.isWinner)}
        />
      )}
    </div>
  );
  const className = clsx(styles.answer, {
    [styles.voted]: result?.voted === true && !isExpired,
    [styles.winner]: result?.isWinner === true,
  });
  if (result != null && onShowVotes != null) {
    return (
      <Clickable className={clsx(className, styles.enabled)} onClick={onShowVotes}>
        {content}
      </Clickable>
    );
  }
  if (!canPick) return <div className={className}>{content}</div>;
  return (
    <Clickable
      className={clsx(className, styles.enabled)}
      role={multiple ? 'checkbox' : 'radio'}
      aria-checked={selected}
      tabIndex={focusable ? 0 : -1}
      onClick={onSelect}
      onKeyDown={multiple ? undefined : moveRadioFocus}
    >
      {content}
    </Clickable>
  );
};

PollAnswer.displayName = 'PollAnswer';

/** The arrow keys go through a poll's radios. */
const moveRadioFocus = (event: KeyboardEvent<HTMLElement>) => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
  if (step == null) return;
  const radios = [...(event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [])];
  const next = radios.at((radios.indexOf(event.currentTarget) + step) % radios.length);
  event.preventDefault();
  next?.focus();
  next?.click();
};
