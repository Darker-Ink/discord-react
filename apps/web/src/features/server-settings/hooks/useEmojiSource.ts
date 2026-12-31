import { useEffect, useState } from 'react';
import { errorMessage } from '@/features/modals';
import { loadEmojiSource, type EmojiSource, type ServerEmoji } from '@/features/server-settings/lib/emojiImage';

/** The image to edit. Both are missing while it loads. */
export const useEmojiSource = (image: File | ServerEmoji) => {
  const [source, setSource] = useState<EmojiSource>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    loadEmojiSource(image)
      .then(setSource)
      .catch((caught: unknown) => setError(errorMessage(caught)));
  }, [image]);

  return { source, error };
};
