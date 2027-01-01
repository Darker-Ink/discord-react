import { useState } from 'react';
import {
  BaseModal,
  IconButton,
  ModalHeader,
  ReactionType,
  showToast,
  XSmallIcon,
  type APIMessage,
  type APIUser,
  type MessageReaction,
  type ModalRenderProps,
} from 'discord-mana';
import { errorMessage } from '@/features/modals';
import { useMessageReactions } from '@/features/message-modals/hooks/useMessageReactions';
import { loadReactionPeople, type PeoplePage } from '@/features/message-modals/lib/people';
import { client } from '@/shared/lib/client';
import { getReactionKey } from '@/features/message-modals/lib/reactions';
import { PagedPeopleList } from './PagedPeopleList';
import { PersonRow } from './PersonRow';
import { ReactionTab } from './ReactionTab';
import styles from './ReactionsModal.module.css';
import { SplitBody } from './SplitBody';
import { SuperReactionHeader } from './SuperReactionHeader';

interface ReactionsModalProps extends ModalRenderProps {
  message: APIMessage;

  /** Opens on this one. The one with the most people when it's left out. */
  initialReaction?: Pick<MessageReaction, 'emoji' | 'type'>;

  currentUserId?: string;

  /** With Manage Messages they can remove everyone's reactions, otherwise only their own. */
  canManageMessages?: boolean;

  onOpenProfile?: (user: APIUser) => void;

  loadPeople?: (message: APIMessage, reaction: MessageReaction, after?: string) => Promise<PeoplePage>;
}

export const ReactionsModal = ({
  message,
  initialReaction,
  currentUserId,
  canManageMessages = false,
  onOpenProfile,
  loadPeople = loadReactionPeople,
  ...props
}: ReactionsModalProps) => {
  const [selectedKey, setSelectedKey] = useState(initialReaction && getReactionKey(initialReaction));
  const { reactions, removeOne } = useMessageReactions(message, props.onClose);

  const selected = reactions.find((reaction) => getReactionKey(reaction) === selectedKey) ?? reactions.at(0);

  const renderPerson = (user: APIUser, reaction: MessageReaction, removeFromList: () => void) => {
    const canRemove = canManageMessages || user.id === currentUserId;

    const remove = () => {
      removeFromList();
      removeOne(reaction);

      const isBurst = reaction.type === ReactionType.BURST;

      client.messages.removeReaction(message, reaction.emoji, { userId: user.id, isBurst }).catch((error: unknown) => {
        showToast({ text: errorMessage(error), variant: 'critical' });
      });
    };

    return (
      <PersonRow
        key={user.id}
        user={user}
        onClick={() => onOpenProfile?.(user)}
        action={
          canRemove && (
            <IconButton size="sm" variant="icon-only" icon={XSmallIcon} aria-label="Remove Reaction" onClick={remove} />
          )
        }
      />
    );
  };

  return (
    <BaseModal {...props} size="md" aria-label="Reactions">
      <ModalHeader title="Reactions" />

      <SplitBody
        className={styles.body}
        sidebarLabel="Reactions"
        sidebar={reactions.map((reaction) => (
          <ReactionTab
            key={getReactionKey(reaction)}
            reaction={reaction}
            colors={message.reactions?.find(({ emoji }) => emoji === reaction.emoji)?.burst_colors}
            isSelected={reaction === selected}
            onSelect={() => setSelectedKey(getReactionKey(reaction))}
          />
        ))}
      >
        {selected?.type === ReactionType.BURST && <SuperReactionHeader emoji={selected.emoji} />}

        {selected && (
          <PagedPeopleList
            key={getReactionKey(selected)}
            className={styles.people}
            load={(after) => loadPeople(message, selected, after)}
            renderPerson={(user, removeFromList) => renderPerson(user, selected, removeFromList)}
          />
        )}
      </SplitBody>
    </BaseModal>
  );
};
