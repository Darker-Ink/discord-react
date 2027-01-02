import type { MediaContextProviderProps } from 'discord-mana';
import { useSensitiveMediaLock } from '@/features/sensitive-media';
import { useAccountSetting } from '@/shared/hooks/useAccountSetting';
import { useReducedMotion } from '@/shared/hooks/useReducedMotion';

/** What the settings say about pictures, videos and emoji everywhere in the app. */
export const useMediaSettings = (): MediaContextProviderProps => {
  const isReduced = useReducedMotion();
  const gifAutoPlay = useAccountSetting('gifAutoPlay');
  const animateEmoji = useAccountSetting('animateEmoji');
  const sensitiveMediaLock = useSensitiveMediaLock();

  return {
    gifAutoPlay: gifAutoPlay && !isReduced,
    animateEmoji: animateEmoji && !isReduced,
    inlineAttachmentMedia: useAccountSetting('inlineAttachmentMedia'),
    inlineEmbedMedia: useAccountSetting('inlineEmbedMedia'),
    sensitiveMediaLock,
  };
};
