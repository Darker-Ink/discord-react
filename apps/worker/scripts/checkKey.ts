/** Checks that the app accepts what UPDATE_SIGNING_KEY signs. Releases nothing. */
import { loadSigningKey } from './signingKey.ts';

loadSigningKey();
console.log('UPDATE_SIGNING_KEY is set and fits the public key in the app.');
