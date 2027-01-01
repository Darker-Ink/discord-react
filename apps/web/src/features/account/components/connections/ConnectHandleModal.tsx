import { useState } from 'react';
import { intl, t } from '@discord/i18n';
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
      throw new UserError(intl.string(t.FEDERATED_SOCIAL_DEFAULT_ERROR));
    }
  };

  const form = useFormSubmit(connect, props.onClose);

  return (
    <FormModalFrame
      {...props}
      form={{ ...form, error: undefined }}
      title={intl.formatToPlainString(t.FEDERATED_SOCIAL_HEADER, { serviceName: name })}
      subtitle={intl.formatToPlainString(t.FEDERATED_SOCIAL_DESCRIPTION, { serviceName: name })}
      submitText={intl.string(t.NEXT)}
      canSubmit={pattern.test(handle.trim())}
    >
      <TextInput
        label={intl.string(t.FEDERATED_SOCIAL_LABEL)}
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
