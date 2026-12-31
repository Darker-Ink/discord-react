import { useState } from 'react';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { UserError } from '@/features/modals';
import { AccountFormModal } from '@/features/account/components/form/AccountFormModal';
import { useFormSubmit } from '@/features/account/hooks/useFormSubmit';
import { authorizeConnection, handlePlatforms, type HandlePlatform } from '@/features/account/lib/connections';

export interface ConnectHandleModalProps extends ModalRenderProps {
  platform: HandlePlatform;
}

export const ConnectHandleModal = ({ platform, ...props }: ConnectHandleModalProps) => {
  const { name, placeholder, pattern } = handlePlatforms[platform];
  const [handle, setHandle] = useState('');

  const connect = async () => {
    try {
      window.open(await authorizeConnection(platform, handle.trim()), '_blank', 'noopener');
    } catch {
      throw new UserError('An unknown error occurred. Maybe check your handle?');
    }
  };

  const form = useFormSubmit(connect, props.onClose);

  return (
    <AccountFormModal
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
    </AccountFormModal>
  );
};
