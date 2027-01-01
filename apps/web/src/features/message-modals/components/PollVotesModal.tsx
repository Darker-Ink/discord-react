import { useState } from 'react';
import { BaseModal, ModalHeader, type APIMessage, type APIPoll, type ModalRenderProps } from 'discord-mana';
import { useLiveMessage } from '@/features/message-modals/hooks/useLiveMessage';
import { loadPollVoters } from '@/features/message-modals/lib/people';
import { openFullProfile } from '@/features/user-profile';
import { useChannel } from '@/shared/hooks/useEntities';
import { pluralize } from '@/shared/lib/pluralize';
import { NoVotes } from './NoVotes';
import { PagedPeopleList } from './PagedPeopleList';
import { PersonRow } from './PersonRow';
import { PollAnswerTab } from './PollAnswerTab';
import styles from './PollVotesModal.module.css';
import { SplitBody } from './SplitBody';
import { VerticalTabs } from './VerticalTabs';

type PollMessage = APIMessage & { poll: APIPoll };

interface PollVotesModalProps extends ModalRenderProps {
  message: PollMessage;

  /** Opens on this one instead of the first. */
  initialAnswerId?: number;
}

export const PollVotesModal = ({ message, initialAnswerId, ...props }: PollVotesModalProps) => {
  const { question, answers, results } = useLiveMessage(message).poll;
  const [selectedId, setSelectedId] = useState(initialAnswerId ?? answers[0]?.answer_id);
  const guildId = useChannel(message.channel_id)?.guild_id;

  const votes = new Map(results?.answer_counts.map(({ id, count }) => [id, count]));
  const totalVotes = [...votes.values()].reduce((total, count) => total + count, 0);

  const selected = answers.find(({ answer_id: id }) => id === selectedId);
  const selectedVotes = votes.get(selectedId) ?? 0;

  const tabs = (
    <VerticalTabs label="Poll answers">
      {answers.map(({ answer_id: id, poll_media: media }) => (
        <PollAnswerTab
          key={id}
          media={media}
          votes={votes.get(id) ?? 0}
          isSelected={id === selectedId}
          onSelect={() => setSelectedId(id)}
        />
      ))}
    </VerticalTabs>
  );

  return (
    <BaseModal {...props} size="lg" aria-label={question.text}>
      <ModalHeader title={question.text} subtitle={pluralize(totalVotes, 'vote')} />

      <SplitBody
        className={styles.body}
        sidebar={tabs}
        panelLabel={`${pluralize(selectedVotes, 'vote')} for ${selected?.poll_media.text}`}
      >
        {selectedVotes > 0 ? (
          <PagedPeopleList
            key={selectedId}
            className={styles.voters}
            load={(after) => loadPollVoters(message, selectedId, after)}
            renderPerson={(user) => (
              <PersonRow
                key={user.id}
                isVoter
                user={user}
                guildId={guildId}
                onClick={() => openFullProfile(user, guildId)}
              />
            )}
          />
        ) : (
          <NoVotes />
        )}
      </SplitBody>
    </BaseModal>
  );
};
