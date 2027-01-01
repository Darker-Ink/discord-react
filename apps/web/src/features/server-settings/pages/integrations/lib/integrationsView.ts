import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { integrationDraft, permissionsDraft, webhookDraft } from './drafts';

export type IntegrationsSection = 'overview' | 'webhooks' | 'following' | 'twitch' | 'youtube' | 'app';

interface IntegrationsView {
  section: IntegrationsSection;

  /** The app that's open in its own section. */
  appId?: string;

  /** The webhook or the channel of a service whose card is open. */
  editedId?: string;

  /** It's scrolled to, and its border lights up. */
  newWebhookId?: string;
}

const OVERVIEW: IntegrationsView = { section: 'overview' };

const view = createStore<IntegrationsView>(() => OVERVIEW);

/** Takes back what was changed on the card that's open. */
export const resetCard = () => {
  webhookDraft.reset();
  integrationDraft.reset();
  permissionsDraft.reset();
};

export const useIntegrationsView = () => useStore(view);

export const openSection = (section: IntegrationsSection, appId?: string) => view.setState({ section, appId });

/** Opens one card and closes the other ones. Undefined closes it too. */
export const editCard = (editedId: string | undefined) => {
  resetCard();
  view.setState({ editedId });
};

export const editNewWebhook = (id: string) => {
  editCard(id);
  view.setState({ newWebhookId: id });
};

/** For the next time the page opens. */
export const resetIntegrations = () => {
  resetCard();
  view.setState(OVERVIEW, true);
};
