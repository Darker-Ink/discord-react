export interface Changelog {
  /** Like 2026-12-31. */
  date: string;

  /** Above the text. A video wins over an image. */
  image?: string;

  video?: string;

  /**
   * Discord markdown, with titles like this:
   *
   *     New things {added}
   *     ======
   */
  body: string;
}

export type ChangelogKind = 'added' | 'fixed' | 'improved' | 'progress';

export interface ChangelogSection {
  /** Left out for text before the first title. */
  title?: string;

  kind?: ChangelogKind;

  /** Markdown. */
  text: string;
}

const TITLE = /^(.+)\n={3,}[ \t]*$/gm;
const KIND = /\s*\{(added|fixed|improved|progress)[^}]*\}\s*$/;

const parseTitle = (line: string): Pick<ChangelogSection, 'title' | 'kind'> => ({
  title: line.replace(KIND, ''),
  kind: KIND.exec(line)?.[1] as ChangelogKind | undefined,
});

export const parseChangelog = (body: string): ChangelogSection[] => {
  const titles = [...body.matchAll(TITLE)];
  const introduction = body.slice(0, titles[0]?.index).trim();

  const sections = titles.map((match, index) => ({
    ...parseTitle(match[1]),
    text: body.slice(match.index + match[0].length, titles[index + 1]?.index).trim(),
  }));

  return introduction ? [{ text: introduction }, ...sections] : sections;
};
