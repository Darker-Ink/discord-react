export interface Rule {
  /** Keeps the inputs apart while they're moved. */
  id: string;

  text: string;
}

export const createRule = (text = ''): Rule => ({ id: crypto.randomUUID(), text });

/** There's always one to write in. */
export const toRules = (texts: string[] | null | undefined) => {
  return (texts?.length ? texts : ['']).map((text) => createRule(text));
};

/** What's saved of them. */
export const readRules = (rules: Rule[]) => rules.map(({ text }) => text.trim()).filter(Boolean);
