import { useState } from 'react';
import type { APIGuild } from 'discord-api-types/v10';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { intl, t } from '@discord-react/intl';
import { FormModal, UserError } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface DeleteServerModalProps extends ModalRenderProps {
  guild: Pick<APIGuild, 'id' | 'name'>;
}

/** Asks for the name of the server, for accounts without multi-factor authentication. */
export const DeleteServerModal = ({ guild, ...props }: DeleteServerModalProps) => {
  const [name, setName] = useState('');

  const submit = () => {
    if (name.toLowerCase() !== guild.name.toLowerCase()) {
      throw new UserError(intl.string(t.DELETE_SERVER_INCORRECT_NAME));
    }

    return client.guilds.delete(guild.id);
  };

  return (
    <FormModal
      {...props}
      title={intl.formatToPlainString(t.DELETE_SERVER_TITLE, { name: guild.name })}
      subtitle={intl.format(t.DELETE_SERVER_BODY, { name: guild.name })}
      submitText={intl.string(t.DELETE_SERVER)}
      submitVariant="critical-primary"
      showsErrorAsText
      onSubmit={submit}
    >
      <TextInput
        label={intl.string(t.DELETE_SERVER_ENTER_NAME)}
        autoComplete="off"
        autoFocus
        value={name}
        onChange={setName}
      />
    </FormModal>
  );
};
