import { useState } from 'react';
import { Modal, Stack, type ModalAction, type ModalRenderProps } from 'discord-mana';
import { addToConversation, createConversation } from '@/features/dms/lib/actions';
import { confirmNewGroup } from '@/features/dms/lib/confirmNewGroup';
import { GROUP_LIMIT, findSameGroups, type GroupSummary } from '@/features/dms/lib/groups';
import { useSubmit } from '@/features/modals';
import { UserPicker } from '@/shared/components/UserPicker';
import { pluralize } from '@/shared/lib/pluralize';
import type { Person } from '@/shared/lib/userNames';
import { GroupInviteField } from './GroupInviteField';
import { NewGroupFields, type NewGroupDetails } from './NewGroupFields';

interface AddToGroupModalProps extends ModalRenderProps {
  friends: Person[];

  /** The conversation to add people to. Without it, a new one is made. */
  conversation?: GroupSummary & { isGroup: boolean };

  /** The user's groups, to warn about making one that already exists. */
  groups?: GroupSummary[];

  limit?: number;
  onOpenConversation?: (channelId: string) => void;
}

const getTitle = (conversation: AddToGroupModalProps['conversation']) => {
  if (!conversation) {
    return 'New Message';
  }

  return conversation.isGroup ? 'Invite to Group DM' : 'Add to DM';
};

/** Starts a conversation, or adds friends to one. */
export const AddToGroupModal = ({
  friends,
  conversation,
  groups = [],
  limit = GROUP_LIMIT,
  onOpenConversation,
  ...modalProps
}: AddToGroupModalProps) => {
  const { onClose } = modalProps;
  const [selected, setSelected] = useState<Person[]>([]);
  const [details, setDetails] = useState<NewGroupDetails>({ name: '', icon: null });

  const recipientIds = conversation?.recipients.map(({ id }) => id) ?? [];
  const selectedIds = selected.map(({ id }) => id);
  const spots = limit - recipientIds.length - 1;
  const isGroup = conversation !== undefined || selected.length > 1;

  const { submit, isPending, error } = useSubmit(async () => {
    const channelId = conversation
      ? await addToConversation(conversation.id, selectedIds)
      : (await createConversation(selectedIds, isGroup ? details : {}))?.id;

    onOpenConversation?.(channelId);
  }, onClose);

  const openConversation = (channelId: string) => {
    onClose();
    onOpenConversation?.(channelId);
  };

  const handleSubmit = () => {
    const sameGroups = isGroup ? findSameGroups(groups, [...recipientIds, ...selectedIds]) : [];

    if (sameGroups.length > 0) {
      void confirmNewGroup.open({ groups: sameGroups, onConfirm: submit, onOpenGroup: openConversation });
    } else {
      void submit();
    }
  };

  if (spots <= 0) {
    return (
      <Modal
        {...modalProps}
        title="The party is full!"
        subtitle={`This group has a ${limit} member limit.`}
        size="sm"
      />
    );
  }

  const cancelAction: ModalAction = { text: 'Cancel', variant: 'secondary', onClick: onClose };

  const submitAction: ModalAction = {
    text: conversation?.isGroup ? 'Add' : isGroup ? 'Create Group Message' : 'Create Message',
    variant: 'primary',
    autoFocus: false,
    disabled: selected.length === 0,
    loading: isPending,
    onClick: handleSubmit,
  };

  return (
    <Modal
      {...modalProps}
      title={getTitle(conversation)}
      subtitle={
        conversation
          ? `You can add ${pluralize(spots - selected.length, 'more person', 'more people')}.`
          : `Group DMs can have up to ${limit} members.`
      }
      notice={error ? { message: error, type: 'critical', role: 'alert' } : undefined}
      actions={conversation ? [submitAction] : [cancelAction, submitAction]}
    >
      <Stack gap={16}>
        <UserPicker
          label="Friends"
          people={friends.filter(({ id }) => !recipientIds.includes(id))}
          selected={selected}
          onChange={setSelected}
          limit={spots}
        />

        {!conversation && isGroup && <NewGroupFields people={selected} details={details} onChange={setDetails} />}
        {conversation?.isGroup && <GroupInviteField channelId={conversation.id} />}
      </Stack>
    </Modal>
  );
};
