import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModal, UserError } from '@/features/modals';
import { deleteGuild } from '@/features/server-settings/lib/actions';

interface DeleteServerModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name'>;
}

/** Asks for the name of the server, for accounts without multi-factor authentication. */
export const DeleteServerModal = ({ guild, ...props }: DeleteServerModalProps) => {
  const [name, setName] = useState('');

  const submit = () => {
    if (name.trim().toLowerCase() !== guild.name.trim().toLowerCase()) {
      throw new UserError("You didn't enter the server name correctly");
    }

    return deleteGuild(guild.id);
  };

  return (
    <FormModal
      {...props}
      title={`Delete '${guild.name}'`}
      subtitle={
        <>
          Are you sure you want to delete <strong>{guild.name}</strong>? This action cannot be undone.
        </>
      }
      submitText="Delete Server"
      submitVariant="critical-primary"
      onSubmit={submit}
    >
      <TextInput label="Enter server name" autoComplete="off" autoFocus value={name} onChange={setName} />
    </FormModal>
  );
};
