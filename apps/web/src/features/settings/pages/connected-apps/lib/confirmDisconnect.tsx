import type { ConnectedAccount } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';
import { NoteBlock } from '@/shared/components/NoteBlock';
import { client } from '@/shared/lib/client';
import type { Platform } from './platforms';

interface DisconnectProps {
  account: ConnectedAccount;
  platform: Platform;
}

export const confirmDisconnect = defineConfirm(({ account, platform: { name, hasApp } }: DisconnectProps) => ({
  variant: 'primary',
  title: intl.formatToPlainString(t.DISCONNECT_ACCOUNT_TITLE, { name }),
  subtitle: intl.format(t.DISCONNECT_ACCOUNT_BODY_V2, { provider: name }),
  confirmText: intl.string(t.DISCONNECT_ACCOUNT),

  children: hasApp && account.two_way_link && (
    <NoteBlock>
      {intl.format(t.CONNECTED_ACCOUNT_IS_AUTHORIZED_APP_DISCONNECT_WARNING, { platformName: name })}
    </NoteBlock>
  ),

  onConfirm: () => client.connections.remove(account.type, account.id),
}));
