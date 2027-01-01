import { MaxCount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useId, useState } from 'react';
import { Button, Modal, showToast, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { useRecipientPicker } from '@/features/dms/hooks/useRecipientPicker';
import { confirmNewGroup } from '@/features/dms/lib/confirmNewGroup';
import { findSameGroups, type GroupSummary } from '@/features/dms/lib/groups';
import type { Recipient } from '@/features/dms/lib/recipients';
import {
  addPeople,
  startConversation,
  type Conversation,
  type NewGroupDetails,
} from '@/features/dms/lib/startConversation';
import { getRecipientCellId, getRecipientListProps } from './getRecipientListProps';
import { GroupInviteField } from './GroupInviteField';
import { NewGroupFields } from './NewGroupFields';
import { RecipientSearch } from './RecipientSearch';

interface AddToGroupModalProps extends ModalRenderProps {
  friends: Recipient[];

  /** People from the user's servers who aren't friends. Undefined when the user isn't in a server. */
  serverMembers?: Recipient[];

  /** More of them are being looked for. */
  isSearching?: boolean;

  onSearch?: (query: string) => void;

  /** The conversation to add people to. Without it, a new one is made. */
  conversation?: Conversation;

  /** The user's groups, to warn about making one that already exists. */
  groups?: GroupSummary[];

  limit?: number;
  onOpenConversation?: (channelId: string) => void;
}

const getTitle = (conversation: Conversation | undefined) => {
  if (!conversation) {
    return intl.string(t.NEW_MESSAGE);
  }

  return conversation.isGroup ? intl.string(t.INVITE_TO_GROUP_DM) : intl.string(t.ADD_TO_DM);
};

/** Starts a conversation, or adds people to one. */
export const AddToGroupModal = ({
  friends,
  serverMembers,
  isSearching = false,
  onSearch,
  conversation,
  groups = [],
  limit = MaxCount.GroupMembers,
  onOpenConversation,
  ...modalProps
}: AddToGroupModalProps) => {
  const { onClose } = modalProps;
  const listId = useId();
  const [details, setDetails] = useState<NewGroupDetails>({ name: '', icon: null });

  const recipientIds = conversation?.recipients.map(({ id }) => id) ?? [];
  const isIncluded = (userId: string) => recipientIds.includes(userId);
  const spots = limit - recipientIds.length - 1;

  // Someone in the group already would only be in the way. In a DM the other person stays, to show they'll be in it.
  const canPick = ({ id }: Recipient) => !conversation?.isGroup || !isIncluded(id);

  const picker = useRecipientPicker({
    friends: friends.filter(canPick),
    serverMembers: serverMembers?.filter(canPick),
    isSearching,
    onSearch,
    isIncluded,
    limit: spots,
  });

  const { selected, activeId } = picker;
  const friendIds = new Set(friends.map(({ id }) => id));

  const save = async () => {
    try {
      const channelId = conversation
        ? await addPeople(conversation, selected, friendIds)
        : await startConversation(selected, friendIds, details);

      onOpenConversation?.(channelId);
    } catch {
      showToast({ text: intl.string(t.ERROR_OCCURRED_TRY_AGAIN), variant: 'critical' });
    }
  };

  const handleSubmit = () => {
    const isGroup = conversation !== undefined || selected.length > 1;
    const sameGroups = isGroup ? findSameGroups(groups, [...recipientIds, ...selected.map(({ id }) => id)]) : [];

    onClose();

    if (sameGroups.length > 0) {
      void confirmNewGroup.open({ groups: sameGroups, onConfirm: save, onOpenGroup: (id) => onOpenConversation?.(id) });
    } else {
      void save();
    }
  };

  if (spots <= 0) {
    return (
      <Modal {...modalProps} title={intl.string(t.GROUP_DM_INVITE_FULL_MAIN)}>
        <div>{intl.formatToPlainString(t.GROUP_DM_INVITE_FULL_SUB2, { number: limit })}</div>
      </Modal>
    );
  }

  const submitAction: ModalAction = {
    text: conversation || selected.length > 1 ? intl.string(t.CREATE_GROUP_MESSAGE) : intl.string(t.CREATE_MESSAGE),
    variant: 'primary',
    autoFocus: false,

    // A new group can start out empty.
    disabled: conversation !== undefined && selected.length === 0,

    onClick: handleSubmit,
  };

  const getFooter = () => {
    if (conversation?.isGroup) {
      return { actionBarInput: <GroupInviteField channelId={conversation.id} /> };
    }

    if (conversation) {
      return { actions: [submitAction] };
    }

    return {
      actions: [
        { text: intl.string(t.CANCEL), variant: 'secondary', onClick: onClose } satisfies ModalAction,
        submitAction,
      ],

      actionBarInput:
        selected.length > 1 ? <NewGroupFields people={selected} details={details} onChange={setDetails} /> : undefined,
    };
  };

  const remaining = spots - selected.length;

  const getSubtitle = () => {
    if (!conversation) {
      return intl.formatToPlainString(t.GROUP_DM_INVITE_MEMBER_LIMIT, { number: limit });
    }

    return remaining > 0
      ? intl.formatToPlainString(t.GROUP_DM_INVITE_REMAINING_PEOPLE, { number: remaining })
      : intl.formatToPlainString(t.GROUP_DM_INVITE_FULL_SUB2, { number: limit });
  };

  return (
    <Modal
      {...modalProps}
      {...getFooter()}
      title={getTitle(conversation)}
      subtitle={getSubtitle()}
      input={
        <RecipientSearch
          picker={picker}
          hasInvited={selected.some(({ id }) => !friendIds.has(id))}
          listId={listId}
          activeCellId={activeId && getRecipientCellId(listId, activeId)}
        >
          {conversation?.isGroup && (
            <Button
              variant="primary"
              text={intl.string(t.ADD)}
              disabled={selected.length === 0}
              onClick={handleSubmit}
            />
          )}
        </RecipientSearch>
      }
      listProps={getRecipientListProps({
        id: listId,
        picker,
        isIncluded,
        emptyText: conversation?.isGroup
          ? intl.string(t.GROUP_DM_INVITE_EMPTY_SUBTITLE_GROUP_DM)
          : intl.string(t.GROUP_DM_INVITE_EMPTY_SUBTITLE_DM),
      })}
    />
  );
};
