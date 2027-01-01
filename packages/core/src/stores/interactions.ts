import { omit, updateKey } from '@core/lib';
import type { InteractionForm, SendError, SentComponent } from '@core/types';
import { createEventStore } from './createEventStore';

export interface OpenForm extends InteractionForm {
  status: 'open' | 'sending' | 'failed';
  error?: SendError;
}

export interface InteractionsState {
  /** By message id, the last button or menu that was used, until it worked. */
  components: Record<string, SentComponent>;

  /** The form that an app opened last. */
  form: OpenForm | null;
}

export const createInteractionsStore = createEventStore<InteractionsState>({
  initialState: { components: {}, form: null },
  handlers: {
    COMPONENT_SEND_START: ({ components }, { messageId, ...component }) => ({
      components: { ...components, [messageId]: { ...component, status: 'sending' } },
    }),

    COMPONENT_SEND_END: ({ components }, { messageId, nonce, error }) => {
      if (components[messageId]?.nonce !== nonce) {
        return { components };
      }

      return {
        components: error
          ? updateKey(components, messageId, (component) => ({ ...component, status: 'failed', error }))
          : omit(components, messageId),
      };
    },

    INTERACTION_MODAL_CREATE: (_state, form) => ({ form: { ...form, status: 'open' } }),

    FORM_SEND_START: ({ form }) => ({ form: form && { ...form, status: 'sending', error: undefined } }),
    FORM_SEND_FAILED: ({ form }, { error }) => ({ form: form && { ...form, status: 'failed', error } }),
    FORM_CLOSE: () => ({ form: null }),

    LOGOUT: () => ({ components: {}, form: null }),
  },
});
