import { createClient } from '@discord-react/core';
import { getClientProperties } from './clientProperties';
import { testEndpoints } from './testEndpoints';

export const client = createClient({
  getProperties: getClientProperties,
  endpoints: testEndpoints,
});
