import { createClient } from '@discord-react/core';
import { requestCaptcha } from './captcha';
import { getClientProperties } from './clientProperties';
import { testEndpoints } from './testEndpoints';

export const client = createClient({
  getProperties: getClientProperties,
  onCaptcha: requestCaptcha,

  // Loaded late, because modals need the client themselves.
  onMfa: async (prompt) => {
    const { requestMfa } = await import('@/features/account/lib/requestMfa');

    return requestMfa(prompt);
  },

  endpoints: testEndpoints,
  storage: localStorage,
});
