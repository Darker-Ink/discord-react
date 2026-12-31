import { createClient } from '@discord-react/core';
import { testEndpoints } from './testEndpoints';

export const client = createClient({ endpoints: testEndpoints });
