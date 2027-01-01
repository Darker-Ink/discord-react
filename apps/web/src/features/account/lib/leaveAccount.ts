import type { ModalOpener } from '@/features/modals';
import { client } from '@/shared/lib/client';
import { deleteUnclaimedAccount, ownsServers, ownsTeams } from './accountConfirms';
import { deleteAccountConfirm, disableAccountConfirm } from './passwordConfirms';

/** It doesn't stop anything when it can't be known. Discord checks it too. */
const hasTeams = async (userId: string) => {
  const teams = await client.applications.getTeams().catch(() => []);

  return teams.some(({ owner_user_id: ownerId }) => ownerId === userId);
};

const hasServers = (userId: string) => {
  return Object.values(client.stores.guilds.getState().guilds).some(({ owner_id: ownerId }) => ownerId === userId);
};

/** Whoever owns something has to give it away first. */
const askUnlessOwner = async (confirm: ModalOpener<object>) => {
  const { user } = client.stores.currentUser.getState();

  if (!user) {
    return;
  }

  if (await hasTeams(user.id)) {
    void ownsTeams.open();
  } else if (hasServers(user.id)) {
    void ownsServers.open();
  } else {
    void (user.email || user.phone ? confirm : deleteUnclaimedAccount).open({});
  }
};

/** Asks for the password first. */
export const disableAccount = () => askUnlessOwner(disableAccountConfirm);

/** Asks for the password first, when there is one. */
export const deleteAccount = () => askUnlessOwner(deleteAccountConfirm);
