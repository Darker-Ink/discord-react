/** Makes text safe to put into a `RegExp`. */
export const escapeRegExp = (text: string) => text.replaceAll(/[\\^$.*+?()[\]{}|\-/]/g, String.raw`\$&`);
