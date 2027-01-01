import { getStageState } from '@discord/core';
import { closeModal } from 'discord-mana';
import { useEffect } from 'react';
import { SPEAK_INVITE_KEY } from '@/features/stages/lib/speakInvite';
import { stageModals } from '@/features/stages/modals';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useChannel } from '@/shared/hooks/useEntities';

/** Asks the user when a moderator wants them to speak. It has to be there once for the whole app. */
export const StageHost = () => {
  const { guildId, channelId, userId } = useClientStore('ownVoice', (voice) => voice);
  const channel = useChannel(channelId);

  const isInvited = useClientStore('voiceStates', ({ voiceStates }) => {
    const state = voiceStates[guildId ?? '']?.[userId ?? ''];

    return state?.channel_id === channelId && getStageState(state) === 'invited';
  });

  useEffect(() => {
    if (!channel || !isInvited) {
      return;
    }

    let isOver = false;
    const close = () => closeModal(SPEAK_INVITE_KEY);

    void stageModals.speakInvite.open({ channel }).then(() => {
      // It was taken back before the modal had loaded.
      if (isOver) {
        close();
      }
    });

    return () => {
      isOver = true;
      close();
    };

    // The channel can change while it's open, which doesn't matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelId, isInvited]);

  return null;
};
