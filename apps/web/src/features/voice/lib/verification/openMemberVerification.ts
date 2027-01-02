import { voiceModals } from '@/features/voice/modals';
import { client } from '@/shared/lib/client';
import { getDisplayName, type Person } from '@/shared/lib/names';
import { hasKeyConflict } from './keyConflict';

export const openMemberVerification = (user: Person) => {
  if (hasKeyConflict(client.stores.rtcConnections.getState(), user.id)) {
    void voiceModals.keyConflict.open({ username: getDisplayName(user) });
  } else {
    void voiceModals.verifyMember.open({ user });
  }
};
