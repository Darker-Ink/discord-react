import { Routes } from '@core/constants';
import type { Rest } from '@core/rest';

export interface Registration {
  email: string;
  username: string;

  /** The display name. */
  globalName: string | null;

  password: string;

  /** Like `2000-12-31`. */
  dateOfBirth: string;

  /** Agrees to the Terms of Service and the Privacy Policy. */
  consent: boolean;

  /** Emails about the product. Leave it out where Discord doesn't ask for it. */
  wantsEmails?: boolean;

  /** The code of an invite to join right away. */
  invite?: string;
}

/** What the law asks for where the user is. */
export interface LocationMetadata {
  /** Like `US`. */
  country_code: string;

  consent_required: boolean;

  /** How old people have to be there. */
  minimum_age?: number;

  /** `required` is about asking, the user can still say no. */
  promotional_email_opt_in?: { required: boolean; pre_checked: boolean };
}

export const createRegistrationActions = (rest: Rest, start: (token: string) => void) => ({
  getLocationMetadata: () =>
    rest.get<LocationMetadata>(Routes.auth.locationMetadata, { withoutToken: true, retries: 2 }),

  /** Makes an account and logs in with it. */
  register: async ({ globalName, dateOfBirth, wantsEmails, invite, ...registration }: Registration) => {
    const { token } = await rest.post<{ token: string }>(Routes.auth.register, {
      body: {
        ...registration,
        fingerprint: await rest.getFingerprint(),
        global_name: globalName,
        date_of_birth: dateOfBirth,
        promotional_email_opt_in: wantsEmails,
        invite: invite ?? null,
        gift_code_sku_id: null,
      },
      withoutToken: true,
      failWhenRateLimited: true,
    });

    start(token);
  },

  isUsernameTaken: async (username: string) => {
    const { taken } = await rest.post<{ taken: boolean | null }>(Routes.auth.isUsernameTaken, {
      body: { username },
      withoutToken: true,
    });

    return taken === true;
  },

  suggestUsername: async (globalName: string) => {
    const { username } = await rest.get<{ username: string }>(Routes.auth.suggestUsername, {
      query: { global_name: globalName },
      withoutToken: true,
    });

    return username;
  },
});
