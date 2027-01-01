import { intl, t } from '@discord/i18n';
import { category, custom } from '@/features/settings/lib/nodes/define';
import { AddConnections } from '@/features/settings/pages/connected-apps/components/AddConnections';
import { Connections } from '@/features/settings/pages/connected-apps/components/Connections';
import { client } from '@/shared/lib/client';
import { loadConnectableApps } from './connectableApps';

const getCardTerms = () => [
  intl.string(t.CONNECTED_ACCOUNTS),
  intl.string(t.DISCONNECT_ACCOUNT),
  intl.string(t.DISPLAY_ON_PROFILE),
  intl.string(t.DISPLAY_DETAILS_ON_PROFILE),
  intl.string(t.SYNC_FRIENDS),
];

const addConnections = custom({
  key: 'connections_add_connections_setting',
  getSearchTerms: () => [intl.string(t.ADD_NEW_CONNECTION), intl.string(t.CONNECTIONS_VIEW_MORE), ...getCardTerms()],
  Component: AddConnections,
  onShow: () => void loadConnectableApps(),
});

const connectedAccounts = custom({
  key: 'connections_connected_accounts_setting',
  getSearchTerms: getCardTerms,
  Component: Connections,

  // The ones that are already there stay when it fails.
  onShow: () => void client.connections.getAll().catch(() => undefined),
});

export const connectionsCategory = category({
  key: 'connections_category',
  title: t.CONNECTIONS,
  description: t.CONNECTIONS_DESCRIPTION,
  items: [addConnections, connectedAccounts],
});
