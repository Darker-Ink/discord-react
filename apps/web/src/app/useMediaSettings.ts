import type { MediaContextProviderProps } from 'discord-mana';
import { useSensitiveMediaLock } from '@/features/sensitive-media';
import { useAccountSetting } from '@/shared/hooks/useAccountSetting';
import { useAnimationSetting } from '@/shared/hooks/useAnimationSetting';

/** What the settings say about pictures, videos and emoji everywhere in the app. */
export const useMediaSettings = (): MediaContextProviderProps => {
  const sensitiveMediaLock = useSensitiveMediaLock();

  return {
    gifAutoPlay: useAnimationSetting('gifAutoPlay'),
    animateEmoji: useAnimationSetting('animateEmoji'),
    inlineAttachmentMedia: useAccountSetting('inlineAttachmentMedia'),
    inlineEmbedMedia: useAccountSetting('inlineEmbedMedia'),
    sensitiveMediaLock,
  };
};
