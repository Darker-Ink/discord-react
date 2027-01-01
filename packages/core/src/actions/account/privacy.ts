import type { ActionContext } from '@core/actions/context';
import { createLoader } from '@core/actions/createLoader';
import { createSession } from '@core/actions/session';
import { ME, Routes, type DataRequestPart } from '@core/constants';
import { toLoaded } from '@core/lib';
import type { AccountStanding, Consents, DataRequest, EmailSettings } from '@core/types';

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

  const setConsents = (consents: Consents) => dispatcher.dispatch('CONSENTS_CHANGE', { consents });

  const setEmailSettings = (settings: EmailSettings) => dispatcher.dispatch('EMAIL_SETTINGS_CHANGE', { settings });

  const loadStanding = createLoader<AccountStanding>(context, {
    get: () => stores.account.getState().standing,
    set: (_key, standing) => dispatcher.dispatch('ACCOUNT_STANDING_CHANGE', { standing }),
    request: () => rest.get<AccountStanding>(Routes.safetyHub),
    maxAge: 0,
  });

  const leave = async (path: string, password: string) => {
    await rest.post(path, { body: { password } });
    session.end('user');
  };

  return {
    /** Logs out everywhere, until the user logs in again. */
    disable: (password: string) => leave(Routes.me.disable, password),

    /** Logs out everywhere. Discord deletes the account after two weeks. */
    delete: (password: string) => leave(Routes.me.delete, password),

    /** What the user lets Discord do with their data, into `stores.account`. */
    loadConsents: async () => {
      if (!stores.account.getState().hasAllConsents) {
        setConsents(await rest.get<Consents>(Routes.me.consent));
      }
    },

    /** Both are lists of `Consent`. */
    updateConsents: async (grant: string[], revoke: string[]) => {
      setConsents(await rest.post<Consents>(Routes.me.consent, { body: { grant, revoke } }));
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

    /** What Discord did about the account, and about its servers, into `stores.account`. */
    loadStanding: () => loadStanding(ME),

    /** Asks Discord to look at a decision again. */
    requestReview: async (classificationId: string, reason: number, text: string) => {
      await rest.put(Routes.requestReview(classificationId), { body: { signal: reason, user_input: text } });
      dispatcher.dispatch('REVIEW_REQUESTED', { classificationId });
    },

    acceptAgreements: () => rest.patch(Routes.me.agreements, { body: { terms: true, privacy: true } }),

    /** Which mails the user wants, into `stores.account`. */
    loadEmailSettings: async () => {
      if (!stores.account.getState().emailSettings) {
        setEmailSettings(await rest.get<EmailSettings>(Routes.me.emailSettings));
      }
    },

    /** Shows right away, and goes back when it fails. */
    updateEmailSettings: async (categories: Record<string, boolean>) => {
      const previous = stores.account.getState().emailSettings;

      setEmailSettings({ initialized: true, ...previous, categories: { ...previous?.categories, ...categories } });

      try {
        setEmailSettings(
          await rest.patch<EmailSettings>(Routes.me.emailSettings, { body: { settings: { categories } } }),
        );
      } catch (error) {
        const current = stores.account.getState().emailSettings;
        const undone = Object.keys(categories).map((name) => [name, previous?.categories[name] ?? false]);

        if (current) {
          setEmailSettings({ ...current, categories: { ...current.categories, ...Object.fromEntries(undone) } });
        }

        throw error;
      }
    },
  };
};
