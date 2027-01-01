import { intl, t } from '@discord/i18n';
import { TextInput, type ModalRenderProps } from 'discord-mana';
import { useEffect, useRef, useState } from 'react';
import { cleanToken } from '@/features/auth/lib/cleanToken';
import { FormError, FormModalFrame, useFormSubmit } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** Our own way to log in, without a password. It opens with Alt+T, see `useTokenLoginShortcut`. */
export const TokenLoginModal = (props: ModalRenderProps) => {
  const [token, setToken] = useState('');
  const isOpen = useRef(false);
  const cleaned = cleanToken(token);

  useEffect(() => {
    isOpen.current = true;

    return () => {
      isOpen.current = false;
    };
  }, []);

  const form = useFormSubmit(
    async () => {
      if (!(await client.auth.checkToken(cleaned))) {
        const message = intl.string(t.TOKEN_LOGIN_INVALID);

        throw new FormError(message, { token: message });
      }

      // The user may have changed their mind while Discord was asked.
      if (isOpen.current) {
        client.auth.start(cleaned);
      }
    },
    props.onClose,
    ['token'],
  );

  return (
    <FormModalFrame
      {...props}
      size="sm"
      title={intl.string(t.TOKEN_LOGIN_TITLE)}
      subtitle={intl.string(t.TOKEN_LOGIN_SUBTITLE)}
      form={form}
      submitText={intl.string(t._LOGIN)}
      canSubmit={cleaned !== ''}
    >
      <TextInput
        label={intl.string(t.TOKEN_LOGIN_FIELD)}
        type="password"
        revealable
        autoFocus
        autoComplete="off"
        spellCheck={false}
        value={token}
        error={form.fieldErrors.token}
        onChange={(value) => {
          setToken(value);
          form.clearErrors();
        }}
      />
    </FormModalFrame>
  );
};
