import { client } from '@/shared/lib/client';
import { threadAlerts } from './threadAlerts';

export const joinThread = async (threadId: string) => {
  try {
    await client.threads.join(threadId);
  } catch (error) {
    void threadAlerts.joinFailed.open({ error });
  }
};

export const reopenThread = async (threadId: string) => {
  try {
    await client.threads.setArchived(threadId, false);
  } catch (error) {
    void threadAlerts.reopenFailed.open({ error });
  }
};

export const unlockThread = async (threadId: string) => {
  try {
    await client.threads.setLocked(threadId, false);
  } catch (error) {
    void threadAlerts.reopenFailed.open({ error });
  }
};
