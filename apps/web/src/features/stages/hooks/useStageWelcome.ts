import { useEffect } from 'react';
import { stageModals } from '@/features/stages/modals';

const KEY = 'discord-react:has-seen-stage';

/** Explains stages the first time that the user opens one. */
export const useStageWelcome = () => {
  useEffect(() => {
    if (localStorage.getItem(KEY) === null) {
      localStorage.setItem(KEY, String(Date.now()));
      void stageModals.welcome.open();
    }
  }, []);
};
