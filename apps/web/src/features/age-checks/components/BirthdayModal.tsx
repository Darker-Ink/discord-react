import { APIError } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Modal, showToast, type ModalRenderProps } from 'discord-mana';
import { useState } from 'react';
import { DateOfBirthField, EMPTY_DATE, formatDate } from '@/features/auth';
import { FormModalFrame, useSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { getBirthdayArticle } from '@/features/age-checks/lib/articles';
import { AGE_GATE_GRAPHIC } from '@/features/age-checks/lib/artwork';
import { getAge } from '@/features/age-checks/lib/getAge';
import { TooYoungModal } from './TooYoungModal';

const ADULT_AGE = 18;

export interface BirthdayModalProps extends ModalRenderProps {
  isServer: boolean;
}

/** Asks accounts from before Discord wanted to know it. It can only be set once. */
export const BirthdayModal = ({ isServer, ...props }: BirthdayModalProps) => {
  const [date, setDate] = useState(EMPTY_DATE);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [tooYoungReason, setTooYoungReason] = useState<string>();
  const birthday = formatDate(date);

  const form = useSubmit(
    async () => {
      setError(undefined);
      await client.account.updateAccount({ date_of_birth: birthday ?? undefined });
      showToast({ text: intl.string(t.AGE_GATE_AGE_VERIFIED_BODY), variant: 'success' });
    },
    props.onClose,
    (caught) => {
      setIsConfirming(false);

      if (caught instanceof APIError) {
        setTooYoungReason(caught.fields.date_of_birth);
        setError(caught.fields.username ? intl.string(t.USER_SETTINGS_UPDATE_FAILURE) : caught.body.message);
      }
    },
  );

  if (tooYoungReason) {
    return <TooYoungModal {...props} reason={tooYoungReason} />;
  }

  if (birthday && isConfirming) {
    return (
      <Modal
        {...props}
        title={intl.formatToPlainString(t.AGE_GATE_CONFIRM_HEADER, { age: getAge(birthday) })}
        subtitle={intl.format(t.AGE_GATE_NSFW_BODY, { helpURL: getBirthdayArticle() })}
        actions={[
          {
            text: intl.string(t.AGE_GATE_CONFIRM_GO_BACK),
            variant: 'secondary',
            onClick: () => setIsConfirming(false),
          },
          { text: intl.string(t.AGE_GATE_CONFIRM_BUTTON), loading: form.isPending, onClick: form.submit },
        ]}
      />
    );
  }

  const submit = async () => {
    if (birthday && getAge(birthday) < ADULT_AGE) {
      setIsConfirming(true);
    } else {
      await form.submit();
    }
  };

  return (
    <FormModalFrame
      {...props}
      form={{ submit, isPending: form.isPending }}
      gradientColor="blue"
      graphic={AGE_GATE_GRAPHIC}
      title={intl.string(isServer ? t.NSFW_GUILD_HEADER : t.AGE_GATE_EXISTING_HEADER)}
      subtitle={intl.format(t.AGE_GATE_NSFW_BODY, { helpURL: getBirthdayArticle() })}
      submitText={intl.string(t.AGE_GATE_SUBMIT)}
      cancelText={intl.string(t.AGE_GATE_GO_BACK)}
      canSubmit={birthday !== null}
    >
      <DateOfBirthField label={intl.string(t.AGE_GATE_YOUR_BIRTHDAY)} value={date} error={error} onChange={setDate} />
    </FormModalFrame>
  );
};
