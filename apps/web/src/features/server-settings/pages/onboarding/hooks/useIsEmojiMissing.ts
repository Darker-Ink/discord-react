import type { APIPartialEmoji } from 'discord-api-types/v10';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** Custom ones can be deleted after they were picked. */
export const useIsEmojiMissing = (emoji: APIPartialEmoji | null | undefined) => {
  const id = emoji?.id;

  return useClientStore('expressions', ({ emojis }) => Boolean(id) && !(id! in emojis));
};
