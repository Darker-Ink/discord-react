import { useState, type FormEvent } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import type { ModalProps, ModalRenderProps } from 'discord-mana';
import { useSubmit } from '@/features/modals';
import { useNewChannel, type NewChannelOptions } from '@/features/channels/hooks/useNewChannel';
import { ChannelDetailsStep } from './ChannelDetailsStep';
import { ChannelMembersStep, type ChannelAudience } from './ChannelMembersStep';

export interface CreateChannelModalProps extends ModalRenderProps, NewChannelOptions, ChannelAudience {
  /** Warns that the server's profile becomes public with its first announcement channel. */
  makesProfilePublic?: boolean;
}

/** Creates a channel or a category, or duplicates a channel. */
export const CreateChannelModal = ({
  transitionState,
  dismissable,
  onClose,
  roles,
  members,
  onSearchMembers,
  makesProfilePublic,
  ...options
}: CreateChannelModalProps) => {
  const newChannel = useNewChannel(options);
  const [isPickingMembers, setPickingMembers] = useState(false);
  const { submit, isPending, error } = useSubmit(newChannel.create, onClose);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (!newChannel.isValid) {
      return;
    }

    if (newChannel.asksForMembers && !isPickingMembers) {
      setPickingMembers(true);
    } else {
      void submit();
    }
  };

  const stepProps = {
    transitionState,
    dismissable,
    onClose,
    newChannel,
    isPending,
    guild: options.guild,
    submitText: newChannel.type === ChannelType.GuildCategory ? 'Create Category' : 'Create Channel',
    notice: error ? ({ message: error, type: 'critical', role: 'alert' } satisfies ModalProps['notice']) : undefined,
  };

  return (
    <form onSubmit={handleSubmit}>
      {isPickingMembers ? (
        <ChannelMembersStep
          {...stepProps}
          roles={roles}
          members={members}
          onSearchMembers={onSearchMembers}
          onBack={() => setPickingMembers(false)}
        />
      ) : (
        <ChannelDetailsStep
          {...stepProps}
          member={options.member}
          category={options.category}
          duplicateOf={options.duplicateOf}
          initialType={options.initialType}
          makesProfilePublic={makesProfilePublic}
        />
      )}
    </form>
  );
};
