import { accountModals } from '@/features/account/modals';
import { client } from '@/shared/lib/client';

/** Explains why something was refused. Whatever asked for it shows its own error too. */
client.subscribe('ACCOUNT_LIMITED', () => {
  void accountModals.limitedAccess.open({}, { modalKey: 'limited-access' });
});
