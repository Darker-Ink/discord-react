import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import type { ModalRenderProps } from 'discord-mana';
import { ModalForm, useFormSubmit } from '@/features/modals';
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
  const [step, setStep] = useState<'details' | 'members' | 'details-again'>('details');

  const { submit, isPending, error, fieldErrors, clearErrors } = useFormSubmit(newChannel.create, onClose, ['name']);

  const pickMembers = () => {
    clearErrors();
    newChannel.setAudience([]);
    setStep('members');
  };

  const stepProps = {
    transitionState,
    dismissable,
    onClose,
    newChannel,
    isPending,
    guild: options.guild,
    submitText: intl.string(newChannel.type === ChannelType.GuildCategory ? t.CREATE_CATEGORY : t.CREATE_CHANNEL),
  };

  if (step === 'members') {
    return (
      <ModalForm canSubmit={!isPending} onSubmit={submit}>
        <ChannelMembersStep
          {...stepProps}
          creatorId={options.member.id}
          roles={roles}
          members={members}
          onSearchMembers={onSearchMembers}
          error={error ?? fieldErrors.name}
          onBack={() => setStep('details-again')}
        />
      </ModalForm>
    );
  }

  return (
    <ModalForm canSubmit={newChannel.isValid && !isPending} onSubmit={newChannel.asksForMembers ? pickMembers : submit}>
      <ChannelDetailsStep
        {...stepProps}
        member={options.member}
        category={options.category}
        duplicateOf={options.duplicateOf}
        initialType={options.initialType}
        makesProfilePublic={makesProfilePublic}
        error={error}
        nameError={fieldErrors.name}
        focuses={step === 'details' ? 'name' : 'submit'}
      />
    </ModalForm>
  );
};
