import { useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import clsx from 'clsx';
import { Button, Text, TextButton } from '@discord-mana/components';
import type { APIPoll } from '../Message/types';
import { PollAnswer, PollAnswerEmoji, type PollAnswerResult } from './PollAnswer';
import { usePollI18n, type PollI18n } from './pollI18n';
import styles from './MessagePoll.module.css';

type Answer = APIPoll['answers'][number];

/** How the client counts a poll down: "3d left", "23h left", "5m left" or "< 1m left". */
const formatTimeLeft = (milliseconds: number, i18n: PollI18n) => {
  const days = Math.floor(milliseconds / 86_400_000);
  const hours = Math.floor(milliseconds / 3_600_000);
  // The last day counts in hours and the last hour in minutes, up to twice as long.
  if (days > 1) return i18n.DAYS_LEFT(days);
  if (hours > 1) return i18n.HOURS_LEFT(hours);
  return i18n.MINUTES_LEFT(Math.floor(milliseconds / 60_000));
};

export interface MessagePollProps {
  poll: APIPoll;
  /** "Now", for the time left (defaults to the current time). */
  now?: Date;
  className?: string;
  /** Votes for these answers; none takes the vote back. What's selected stays when it gives back `false`. */
  onVote?: (answerIds: number[]) => void | Promise<unknown>;
  /** Shows who voted, starting with an answer if one was clicked. */
  onShowVotes?: (answerId?: number) => void;
  /** Replaces the question's text (e.g. an inline editor). */
  renderQuestion?: (text: string) => ReactNode;
  /** Replaces an answer's text. */
  renderAnswerText?: (answer: Answer, index: number) => ReactNode;
  /** Replaces what is before an answer's text (its emoji). */
  renderAnswerStart?: (answer: Answer, index: number) => ReactNode;
  /** Replaces what is after an answer's text (the radio or checkbox). */
  renderAnswerEnd?: (answer: Answer, index: number) => ReactNode;
  /** After the answers (e.g. an "add answer" button). */
  afterAnswers?: ReactNode;
  /** Inside the card, after the vote bar. */
  children?: ReactNode;
  /** Props for the card itself. */
  containerProps?: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement>; [key: `data-${string}`]: unknown };
}

const getResults = (poll: APIPoll, isExpired: boolean) => {
  const counts = new Map((poll.results?.answer_counts ?? []).map((answer) => [answer.id, answer]));
  const all = [...counts.values()];
  const total = all.reduce((sum, { count }) => sum + count, 0);
  const most = Math.max(0, ...all.map(({ count }) => count));
  return {
    total,
    hasVoted: all.some((answer) => answer.me_voted),
    getResult: (id: number): PollAnswerResult => {
      const { count = 0, me_voted: voted = false } = counts.get(id) ?? {};
      return {
        count,
        percentage: total === 0 ? 0 : Math.round((100 * count) / total),
        voted,
        isWinner: isExpired && count > 0 && count === most,
      };
    },
  };
};

/**
 * A message's poll: the question and its answers with radios or checkboxes, or how many voted for each once the viewer
 * voted, asked for the results or the poll ended. Without `onVote` it can only be read.
 */
export const MessagePoll = ({
  poll,
  now,
  className,
  onVote,
  onShowVotes,
  renderQuestion,
  renderAnswerText,
  renderAnswerStart,
  renderAnswerEnd,
  afterAnswers,
  children,
  containerProps,
}: MessagePollProps) => {
  const i18n = usePollI18n();
  const [selected, setSelected] = useState<number[]>([]);
  const [showsResults, setShowsResults] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const multiple = poll.allow_multiselect;
  const left = poll.expiry == null ? NaN : Date.parse(poll.expiry) - (now ?? new Date()).getTime();
  const isExpired = left <= 0 || poll.results?.is_finalized === true;
  const timeLeft = isExpired ? i18n.CLOSED : Number.isNaN(left) ? null : formatTimeLeft(left, i18n);
  const { total, hasVoted, getResult } = getResults(poll, isExpired);
  const hasResults = isExpired || hasVoted || showsResults;
  const question = poll.question.text ?? '';
  const pick = (id: number) => {
    if (!multiple) setSelected([id]);
    else setSelected(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);
  };
  const vote = async (ids: number[]) => {
    setSubmitting(true);
    try {
      if ((await onVote?.(ids)) !== false) setSelected([]);
    } finally {
      setSubmitting(false);
    }
  };
  const action =
    onVote == null || isExpired ? null : hasVoted ? (
      <Button
        variant="secondary"
        size="sm"
        text={i18n.REMOVE_VOTE}
        disabled={submitting}
        onClick={() => void vote([])}
      />
    ) : showsResults ? (
      <Button variant="secondary" size="sm" text={i18n.HIDE_RESULTS} onClick={() => setShowsResults(false)} />
    ) : (
      <>
        <TextButton
          variant="secondary"
          textVariant="body-sm/medium"
          text={i18n.SHOW_RESULTS}
          onClick={() => setShowsResults(true)}
        />
        <Button
          variant="primary"
          size="sm"
          text={i18n.VOTE}
          disabled={selected.length === 0 || submitting}
          onClick={() => void vote(selected)}
        />
      </>
    );
  return (
    <div {...containerProps} className={clsx(styles.container, className, containerProps?.className)}>
      <div className={styles.header}>
        <Text variant="body-md/medium" color="text-strong" className={styles.question} scaleFontToUserSetting>
          {renderQuestion != null ? renderQuestion(question) : question}
        </Text>
        {onVote != null && !isExpired && (
          <Text variant="body-sm/normal" color="text-muted" className={styles.prompt} scaleFontToUserSetting>
            {multiple ? i18n.SELECT_MULTIPLE_ANSWERS : i18n.SELECT_ONE_ANSWER}
          </Text>
        )}
      </div>
      <div className={styles.answersContainer} role={multiple || hasResults ? undefined : 'radiogroup'}>
        {poll.answers.map((answer, index) => {
          const { answer_id: id, poll_media: media } = answer;
          const isSelected = selected.includes(id);
          return (
            <PollAnswer
              key={id}
              text={renderAnswerText != null ? renderAnswerText(answer, index) : (media.text ?? '')}
              start={
                renderAnswerStart != null
                  ? renderAnswerStart(answer, index)
                  : media.emoji != null && <PollAnswerEmoji emoji={media.emoji} />
              }
              end={renderAnswerEnd?.(answer, index)}
              multiple={multiple}
              isExpired={isExpired}
              selected={isSelected}
              focusable={multiple || isSelected || (selected.length === 0 && index === 0)}
              result={hasResults ? getResult(id) : null}
              onSelect={onVote != null ? () => pick(id) : undefined}
              onShowVotes={onShowVotes != null ? () => onShowVotes(id) : undefined}
            />
          );
        })}
        {afterAnswers}
      </div>
      <div className={styles.bottomBar}>
        <div className={clsx(styles.detailsText, styles.votes)}>
          {onVote != null || isExpired ? (
            <TextButton
              variant="secondary"
              textVariant="body-sm/medium"
              text={i18n.VOTES(total)}
              onClick={() => onShowVotes?.()}
            />
          ) : (
            <Text variant="body-sm/normal" color="text-muted" scaleFontToUserSetting>
              {i18n.NOT_INTERACTIVE}
            </Text>
          )}
          {timeLeft != null && (onVote != null || isExpired) && (
            <Text variant="body-sm/normal" color="text-muted" scaleFontToUserSetting>
              {timeLeft}
            </Text>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
};

MessagePoll.displayName = 'MessagePoll';
