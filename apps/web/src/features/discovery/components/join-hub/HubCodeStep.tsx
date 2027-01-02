import { intl, t } from '@discord/i18n';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { FormModalFrame, useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { openServer } from '@/shared/lib/openServer';

const SEND_EVERY = 1000;

interface HubCodeStepProps extends ModalRenderProps {
  email: string;
  hubId: string | undefined;
}

export const HubCodeStep = ({ email, hubId, ...props }: HubCodeStepProps) => {
  const [code, setCode] = useState('');
  const [isWaiting, setWaiting] = useState(false);

  const { error, ...form } = useSubmit(async () => {
    if (!hubId) {
      return;
    }

    const { guild } = await client.studentHubs.verifyCode(email, hubId, code);

    if (guild) {
      props.onClose();
      await openServer(guild.id);
    }
  });

  const sendAgain = () => {
    if (isWaiting) {
      return;
    }

    setWaiting(true);
    setTimeout(() => setWaiting(false), SEND_EVERY);
    void client.studentHubs.sendCode(email, hubId).catch(() => {});
  };

  return (
    <FormModalFrame
      {...props}
      form={form}
      title={intl.string(t.HUB_VERIFY_EMAIL_ADDRESS)}
      subtitle={intl.format(t.HUB_PIN_DESCRIPTION, { email, onClick: sendAgain })}
      submitText={intl.string(t.SUBMIT)}
      cancelText={null}
    >
      <TextInput label={intl.string(t.HUB_ENTER_PIN)} value={code} onChange={setCode} error={error} />
    </FormModalFrame>
  );
};
