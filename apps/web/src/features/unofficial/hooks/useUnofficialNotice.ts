import { useEffect } from 'react';
import { hasSeenNotice } from '@/features/unofficial/lib/seenNotice';
import { unofficialModals } from '@/features/unofficial/modals';

/** Says what Inkcord is and what can happen, until the user has read it once on this device. */
export const useUnofficialNotice = () => {
  useEffect(() => {
    if (!hasSeenNotice()) {
      void unofficialModals.notice.open();
    }
  }, []);
};
