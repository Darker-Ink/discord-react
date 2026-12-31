import { useState } from 'react';
import {
  BaseModal,
  ModalHeader,
  type APIMessage,
  type APIPoll,
  type APIUser,
  type ModalRenderProps,
} from 'discord-mana';
import { loadPollVoters, type PeoplePage } from '@/features/message-modals/lib/actions';
import { pluralize } from '@/shared/lib/pluralize';
import { NoVotes } from './NoVotes';
import { PagedPeopleList } from './PagedPeopleList';
import { PersonRow } from './PersonRow';
import { PollAnswerTab } from './PollAnswerTab';
import styles from './PollVotesModal.module.css';
import { SplitBody } from './SplitBody';

interface PollVotesModalProps extends ModalRenderProps {
  message: APIMessage & { poll: APIPoll };

  /** Opens on this one instead of the first. */
  initialAnswerId?: number;

  onOpenProfile?: (user: APIUser) => void;
  loadPeople?: (message: APIMessage, answerId: number, after?: string) => Promise<PeoplePage>;
}

export const PollVotesModal = ({
  message,
  initialAnswerId,
  onOpenProfile,
  loadPeople = loadPollVoters,
  ...props
}: PollVotesModalProps) => {
  const { question, answers, results } = message.poll;
  const [selectedId, setSelectedId] = useState(initialAnswerId ?? answers[0]?.answer_id);

  const votes = new Map(results?.answer_counts.map(({ id, count }) => [id, count]));
  const totalVotes = [...votes.values()].reduce((total, count) => total + count, 0);

  return (
    <BaseModal {...props} size="lg" aria-label={question.text}>
      <ModalHeader title={question.text} subtitle={pluralize(totalVotes, 'vote')} />

      <SplitBody
        className={styles.body}
        sidebarLabel="Poll answers"
        sidebar={answers.map(({ answer_id: id, poll_media: media }) => (
          <PollAnswerTab
            key={id}
            media={media}
            votes={votes.get(id) ?? 0}
            isSelected={id === selectedId}
            onSelect={() => setSelectedId(id)}
          />
        ))}
      >
        {votes.get(selectedId) ? (
          <PagedPeopleList
            key={selectedId}
            className={styles.voters}
            load={(after) => loadPeople(message, selectedId, after)}
            renderPerson={(user) => <PersonRow key={user.id} user={user} onClick={() => onOpenProfile?.(user)} />}
          />
        ) : (
          <NoVotes />
        )}
      </SplitBody>
    </BaseModal>
  );
};
