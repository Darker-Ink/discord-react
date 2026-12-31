import { useState } from 'react';
import { Modal, type ModalRenderProps } from 'discord-mana';
import { acceptFriendRequest, clearOtherRequests, ignoreFriendRequest } from '@/features/dms/lib/actions';
import { useSubmit } from '@/features/modals';
import type { Person } from '@/shared/lib/userNames';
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
  const { submit: clear, isPending, error } = useSubmit(clearOtherRequests, onClose);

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
      title="Other requests"
      subtitle="These requests are from accounts you've ignored, or that appear to be spam"
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actions={
        remaining.length > 1
          ? [{ text: 'Clear all', variant: 'secondary', loading: isPending, onClick: () => void clear() }]
          : []
      }
    >
      {remaining
        .toSorted((a, b) => Number(b.isIgnored) - Number(a.isIgnored))
        .map(({ user, isIgnored }) => (
          <OtherRequestRow
            key={user.id}
            user={user}
            details={isIgnored ? 'Ignored' : 'Potential spam'}
            onAccept={() => void answer(user.id, acceptFriendRequest)}
            onIgnore={() => void answer(user.id, ignoreFriendRequest)}
            onOpenProfile={() => onOpenProfile?.(user.id)}
          />
        ))}
    </Modal>
  );
};
