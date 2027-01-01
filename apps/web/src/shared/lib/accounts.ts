import { createAccounts } from '@discord-react/core';
import { client } from './client';
import { tokenStorage } from './tokenStorage';

/** The accounts on this device. A login while another one is open adds to them. */
export const accounts = createAccounts(client, tokenStorage);
