import { createClient } from '@discord-react/core';
import { requestCaptcha } from './captcha';
import { getClientProperties } from './clientProperties';
import { testEndpoints } from './testEndpoints';

export const client = createClient({
  getProperties: getClientProperties,
  onCaptcha: requestCaptcha,
  endpoints: testEndpoints,
});
