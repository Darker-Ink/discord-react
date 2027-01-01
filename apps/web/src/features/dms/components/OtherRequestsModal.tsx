import { intl, t } from '@discord/i18n';
import { useState } from 'react';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { useSubmit } from '@/features/modals';
import type { Person } from '@/shared/lib/names';
import { OtherRequestRow } from './OtherRequestRow';

export interface OtherRequest {
  user: Person;
  isIgnored: boolean;
}

interface OtherRequestsModalProps extends ModalRenderProps {
  /** Friend requests that are probably spam, or from ignored people. */
  requests: OtherRequest[];

  onOpenProfile?: (userId: string) => void;
}

export const OtherRequestsModal = ({ requests, onOpenProfile, ...modalProps }: OtherRequestsModalProps) => {
  const { onClose } = modalProps;
  const [remaining, setRemaining] = useState(requests);

  const {
    submit: clear,
    isPending,
    error,
  } = useSubmit(() => client.relationships.clearRequests({ onlyHidden: true }), onClose);

  const answer = async (userId: string, action: (userId: string) => Promise<unknown>) => {
    await action(userId);

    const next = remaining.filter(({ user }) => user.id !== userId);

    setRemaining(next);

    if (next.length === 0) {
      onClose();
    }
  };

  return (
    <Modal
      {...modalProps}
      title={intl.string(t.FRIEND_REQUESTS_OTHER_MODAL_TITLE)}
      subtitle={intl.string(t.FRIEND_REQUESTS_OTHER_MODAL_DESCRIPTION)}
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actions={
        remaining.length > 1
          ? [{ text: intl.string(t.CLEAR_ALL), variant: 'secondary', loading: isPending, onClick: () => void clear() }]
          : []
      }
    >
      {remaining
        .toSorted((a, b) => Number(b.isIgnored) - Number(a.isIgnored))
        .map(({ user, isIgnored }) => (
          <OtherRequestRow
            key={user.id}
            user={user}
            details={
              isIgnored
                ? intl.string(t.FRIEND_REQUESTS_SPAM_AND_IGNORED_MODAL_IGNORED)
                : intl.string(t.FRIEND_REQUESTS_SPAM_AND_IGNORED_MODAL_SPAM)
            }
            onAccept={() => void answer(user.id, client.relationships.add)}
            onIgnore={() => void answer(user.id, client.relationships.remove)}
            onOpenProfile={() => onOpenProfile?.(user.id)}
          />
        ))}
    </Modal>
  );
};
