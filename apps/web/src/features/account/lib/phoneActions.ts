import { request } from '@/shared/lib/request';

/** Discord wants to know where a number is changed from. This client only does it in the settings. */
const REASON = 'user_settings_update';

/** Texts a code to a new number. */
export const sendPhoneCode = (phone: string) => {
  return request('POST', '/users/@me/phone', { body: { phone, change_phone_reason: REASON } });
};

export const verifyPhone = async (phone: string, code: string) => {
  const { token } = await request<{ token: string }>('POST', '/phone-verifications/verify', { body: { phone, code } });

  return token;
};

/** Saves the number that was verified with this token. */
export const savePhone = (token: string, password: string) => {
  return request('POST', '/users/@me/phone', {
    body: { phone_token: token, password, change_phone_reason: REASON },
  });
};

export const removePhone = (password: string) => {
  return request('DELETE', '/users/@me/phone', { body: { password, change_phone_reason: REASON } });
};
