import { createClient } from '@discord-react/core';
import { intl } from '@discord-react/intl';
import { requestCaptcha } from './captcha';
import { getClientProperties } from './clientProperties';
import { testEndpoints } from './testEndpoints';

export const client = createClient({
  getProperties: getClientProperties,
  getLocale: () => intl.currentLocale,
  onCaptcha: requestCaptcha,

  // Loaded late, because modals need the client themselves.
  onMfa: async (prompt) => {
    const { requestMfa } = await import('@/features/account/lib/requestMfa');

    return requestMfa(prompt);
  },

  endpoints: testEndpoints,
  storage: localStorage,
});
