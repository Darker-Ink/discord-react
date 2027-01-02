import { intl, t } from '@discord/i18n';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { FormModalFrame, useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';

interface HubWaitlistStepProps extends ModalRenderProps {
  email: string;
  school: string;
  onChange: (school: string) => void;
  onBack: () => void;
  onJoin: () => void;
}

export const HubWaitlistStep = ({ email, school, onChange, onBack, onJoin, ...props }: HubWaitlistStepProps) => {
  const { error, ...form } = useSubmit(() => client.studentHubs.joinWaitlist(email, school), onJoin);

  return (
    <FormModalFrame
      {...props}
      form={form}
      title={intl.string(t.HUB_EMAIL_CONNECTION_SCHOOL_SUBMIT_HEADER)}
      subtitle={intl.string(t.HUB_EMAIL_CONNECTION_SCHOOL_SUBMIT_DESCRIPTION)}
      submitText={intl.string(t.JOIN_WAITLIST)}
      cancelText={intl.string(t.BACK)}
      onCancel={onBack}
    >
      <TextInput
        label={intl.string(t.HUB_EMAIL_CONNECTION_SCHOOL_SUBMIT_INPUT_HEADER)}
        placeholder={intl.string(t.HUB_EMAIL_CONNECTION_SCHOOL_SUBMIT_INPUT_PLACEHOLDER)}
        value={school}
        onChange={onChange}
        error={error}
      />
    </FormModalFrame>
  );
};
