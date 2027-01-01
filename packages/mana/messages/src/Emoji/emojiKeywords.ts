type EmojiKeywords = Record<string, string[]>;

let keywords: EmojiKeywords = {};

/** Words that also find an emoji in the picker, by the emoji's first name, like "soup" for `ramen`. */
export const setEmojiKeywords = (next: EmojiKeywords) => {
  keywords = next;
};

export const getEmojiKeywords = (name: string) => keywords[name] ?? [];
