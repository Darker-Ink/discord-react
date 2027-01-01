import { intl, t } from '@discord/i18n';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { useEffect } from 'react';
import { useListedPeople } from '@/features/friends/hooks/usePeople';
import { useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import styles from './OtherRequestsModal.module.css';
import { RequestRow } from './RequestRow';

/** Requests that are probably spam, or from people the user ignores. Closes after the last one is answered. */
export const OtherRequestsModal = (props: ModalRenderProps) => {
  const { onClose } = props;
  const ignored = useListedPeople(['ignoredRequests']);
  const spam = useListedPeople(['spam']);
  const count = ignored.length + spam.length;

  const { submit, isPending, error } = useSubmit(
    () => client.relationships.clearRequests({ onlyHidden: true }),
    onClose,
  );

  useEffect(() => {
    if (count === 0) {
      onClose();
    }
  }, [count, onClose]);

  return (
    <Modal
      {...props}
      title={intl.string(t.FRIEND_REQUESTS_OTHER_MODAL_TITLE)}
      subtitle={intl.string(t.FRIEND_REQUESTS_OTHER_MODAL_DESCRIPTION)}
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actions={
        count > 1
          ? [{ text: intl.string(t.CLEAR_ALL), variant: 'secondary', loading: isPending, onClick: () => void submit() }]
          : []
      }
    >
      <div className={styles.requests}>
        {ignored.map((person) => (
          <RequestRow
            key={person.id}
            isInModal
            person={person}
            details={intl.string(t.FRIEND_REQUESTS_SPAM_AND_IGNORED_MODAL_IGNORED)}
          />
        ))}

        {spam.map((person) => (
          <RequestRow
            key={person.id}
            isInModal
            person={person}
            details={intl.string(t.FRIEND_REQUESTS_SPAM_AND_IGNORED_MODAL_SPAM)}
          />
        ))}
      </div>
    </Modal>
  );
};
