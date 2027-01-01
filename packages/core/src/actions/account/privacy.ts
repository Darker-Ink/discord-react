import type { ActionContext } from '@core/actions/context';
import { createLoader } from '@core/actions/createLoader';
import { createSession } from '@core/actions/session';
import { ME, Routes, type DataRequestPart } from '@core/constants';
import { toLoaded } from '@core/lib';
import type { Consents, DataRequest } from '@core/types';

export interface EmailSettings {
  initialized: boolean;

  /** Which kinds of mails the user wants. */
  categories: Record<string, boolean>;
}

export interface AccountStanding {
  account_standing: { state: number };

  /** Each time the user broke the rules. */
  classifications: { id: string; description: string; max_expiration_time: string; [name: string]: unknown }[];

  guild_classifications?: unknown[];
  is_appeal_eligible?: boolean;
  username?: string;
}

export const createPrivacyActions = (context: ActionContext) => {
  const { rest, dispatcher, stores } = context;
  const session = createSession(context);

  const loadDataRequest = createLoader<DataRequest | null>(context, {
    get: () => stores.account.getState().dataRequest,
    set: (_key, request) => dispatcher.dispatch('DATA_REQUEST_CHANGE', { request }),

    // There's no body when they never asked.
    request: async () => (await rest.get<DataRequest | undefined>(Routes.me.dataRequests)) ?? null,

    maxAge: 0,
  });

  const storeConsents = (consents: Consents) => {
    dispatcher.dispatch('CONSENTS_CHANGE', { consents });

    return consents;
  };

  const leave = async (path: string, password: string) => {
    await rest.post(path, { body: { password } });
    session.end('user');
  };

  return {
    /** Logs out everywhere, until the user logs in again. */
    disable: (password: string) => leave(Routes.me.disable, password),

    /** Logs out everywhere. Discord deletes the account after two weeks. */
    delete: (password: string) => leave(Routes.me.delete, password),

    /** Gets them into `stores.account`. READY has them too. */
    getConsents: async () => storeConsents(await rest.get<Consents>(Routes.me.consent)),

    updateConsents: async (grant: string[], revoke: string[]) => {
      return storeConsents(await rest.post<Consents>(Routes.me.consent, { body: { grant, revoke } }));
    },

    /** The last time they asked for a copy of their data, into `stores.account`. */
    loadDataRequest: () => loadDataRequest(ME),

    /**
     * Asks for a copy of the user's data, with at least one part. Discord mails it, which can take a month. See
     * `getDataRequestBlock` for when they can.
     */
    requestData: async (parts: DataRequestPart[]) => {
      const request = await rest.post<DataRequest>(Routes.me.dataRequests, { body: { backends: parts } });

      dispatcher.dispatch('DATA_REQUEST_CHANGE', { request: toLoaded(request) });
    },

    /** What Discord did about the account, and about its servers. */
    getStanding: () => rest.get<AccountStanding>(Routes.safetyHub),

    /** Asks Discord to look at a decision again. */
    requestReview: (classificationId: string, reason: number, text: string) => {
      return rest.put(Routes.requestReview(classificationId), { body: { signal: reason, user_input: text } });
    },

    acceptAgreements: () => rest.patch(Routes.me.agreements, { body: { terms: true, privacy: true } }),

    getEmailSettings: () => rest.get<EmailSettings>(Routes.me.emailSettings),

    updateEmailSettings: (categories: Record<string, boolean>) => {
      return rest.patch<EmailSettings>(Routes.me.emailSettings, { body: { settings: { categories } } });
    },
  };
};
