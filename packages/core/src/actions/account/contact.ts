import type { ActionContext } from '@core/actions/context';
import { Routes } from '@core/constants';

/** Discord wants to know where a number is changed from. */
export type PhoneChangeReason =
  'user_action_required' | 'user_settings_update' | 'guild_phone_required' | 'mfa_phone_update' | 'contact_sync';

const SETTINGS: PhoneChangeReason = 'user_settings_update';

/** The email address and the phone number. The address itself is changed with `updateAccount`. */
export const createContactActions = ({ rest }: ActionContext) => ({
  /** Mails a code to the current address. */
  sendEmailCode: () => rest.put(Routes.me.email),

  /** Resolves with the `email_token` that `updateAccount` needs. */
  verifyEmailCode: async (code: string) => {
    const { token } = await rest.post<{ token: string }>(Routes.me.verifyEmailCode, { body: { code } });

    return token;
  },

  resendVerificationEmail: () => rest.post(Routes.auth.resendVerificationEmail),

  /** Texts a code to a new number. */
  sendPhoneCode: (phone: string, reason: PhoneChangeReason = SETTINGS) => {
    return rest.post(Routes.me.phone, { body: { phone, change_phone_reason: reason } });
  },

  /** The token is from `auth.verifyPhone`. */
  savePhone: (token: string, password: string, reason: PhoneChangeReason = SETTINGS) => {
    return rest.post(Routes.me.phone, { body: { phone_token: token, password, change_phone_reason: reason } });
  },

  removePhone: (password: string, reason: PhoneChangeReason = SETTINGS) => {
    return rest.delete(Routes.me.phone, { body: { password, change_phone_reason: reason } });
  },

  /** For when Discord wants the number that's already there to be checked again. */
  sendReverificationCode: (phone: string, reason: PhoneChangeReason) => {
    return rest.post(Routes.me.reverifyPhone, { body: { phone, change_phone_reason: reason } });
  },

  reverifyPhone: (token: string, password: string, reason: PhoneChangeReason) => {
    return rest.post(Routes.me.reverifyPhone, {
      body: { phone_token: token, password, change_phone_reason: reason },
    });
  },
});
