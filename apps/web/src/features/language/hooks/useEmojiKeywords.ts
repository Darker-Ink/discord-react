import { useLocale } from '@discord-react/intl';
import { setEmojiKeywords } from 'discord-mana';
import { useEffect } from 'react';
import { loadEmojiKeywords } from '@/features/language/lib/loadEmojiKeywords';

/** Lets the emoji picker find emojis by what they mean, like "soup" for a bowl of ramen. */
export const useEmojiKeywords = () => {
  const locale = useLocale();

  useEffect(() => {
    let isCurrent = true;

    void loadEmojiKeywords(locale).then((keywords) => {
      if (isCurrent) {
        setEmojiKeywords(keywords);
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [locale]);
};
