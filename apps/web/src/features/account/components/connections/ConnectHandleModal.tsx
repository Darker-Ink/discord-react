import { useState } from 'react';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { UserError, FormModalFrame, useFormSubmit } from '@/features/modals';
import { handlePlatforms, type HandlePlatform } from '@/features/account/lib/connections';
import { client } from '@/shared/lib/client';

export interface ConnectHandleModalProps extends ModalRenderProps {
  platform: HandlePlatform;
}

export const ConnectHandleModal = ({ platform, ...props }: ConnectHandleModalProps) => {
  const { name, placeholder, pattern } = handlePlatforms[platform];
  const [handle, setHandle] = useState('');

  const connect = async () => {
    try {
      window.open(await client.connections.authorize(platform, handle.trim()), '_blank', 'noopener');
    } catch {
      throw new UserError('An unknown error occurred. Maybe check your handle?');
    }
  };

  const form = useFormSubmit(connect, props.onClose);

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      title={`Connect your ${name} Account`}
      subtitle={`Verify your ${name} account and show it off on your profile!`}
      submitText="Next"
      canSubmit={pattern.test(handle.trim())}
    >
      <TextInput
        label="Handle"
        autoFocus
        placeholder={placeholder}
        value={handle}
        error={form.error}
        disabled={form.isPending}
        onChange={setHandle}
      />
    </FormModalFrame>
  );
};
