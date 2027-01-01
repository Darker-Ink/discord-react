import type { ActionContext } from '@core/actions/context';
import { createSession } from '@core/actions/session';
import { Routes } from '@core/constants';

/** What the user lets Discord do with their data, by name. */
export type Consents = Record<string, { consented: boolean }>;

/** A copy of the user's data that they asked for. */
export interface DataRequest {
  harvest_id: string;
  user_id: string;
  status: number;
  created_at: string;
  completed_at: string | null;
}

export interface EmailSettings {
  initialized: boolean;

  /** Which kinds of mails the user wants. */
  categories: Record<string, boolean>;
}

export const createPrivacyActions = (context: ActionContext) => {
  const { rest } = context;
  const session = createSession(context);

  const leave = async (path: string, password: string) => {
    await rest.post(path, { body: { password } });
    session.end('user');
  };

  return {
    /** Logs out everywhere, until the user logs in again. */
    disable: (password: string) => leave(Routes.me.disable, password),

    /** Logs out everywhere. Discord deletes the account after two weeks. */
    delete: (password: string) => leave(Routes.me.delete, password),

    getConsents: () => rest.get<Consents>(Routes.me.consent),

    updateConsents: (grant: string[], revoke: string[]) => {
      return rest.post<Consents>(Routes.me.consent, { body: { grant, revoke } });
    },

    /** The last one. Undefined when there's none. */
    getDataRequest: () => rest.get<DataRequest | undefined>(Routes.me.dataRequests),

    /** `parts` is which data to get, like `messages`. Everything without it. */
    requestData: (parts?: string[]) => rest.post<DataRequest>(Routes.me.dataRequests, { body: { backends: parts } }),

    acceptAgreements: () => rest.patch(Routes.me.agreements, { body: { terms: true, privacy: true } }),

    getEmailSettings: () => rest.get<EmailSettings>(Routes.me.emailSettings),

    updateEmailSettings: (categories: Record<string, boolean>) => {
      return rest.patch<EmailSettings>(Routes.me.emailSettings, { body: { settings: { categories } } });
    },
  };
};
