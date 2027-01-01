import { createResolvers } from './resolvers';

interface PlainTextOptions {
  guildId: string | null | undefined;

  /** What to do with a name that replaces a mention. */
  wrapName?: (name: string) => string;
}

/** Nothing in code is a mention. */
const CODE = /(```[\s\S]*?```|`[^`]*`)/;

/** Mentions and emojis as they look, not as they're sent. Other markdown stays. */
export const toPlainText = (content: string, { guildId, wrapName = (name) => name }: PlainTextOptions) => {
  const { resolveUser, resolveMember, resolveChannel, resolveRole } = createResolvers(guildId ?? null);

  const replaceMentions = (text: string) => {
    return text
      .replace(/<@!?(\d+)>/g, (mention: string, id: string) => {
        const user = resolveUser?.(id);
        const name = resolveMember?.(id)?.nick ?? user?.global_name ?? user?.username;

        return wrapName(name ? `@${name}` : mention);
      })
      .replace(/<@&(\d+)>/g, (mention: string, id: string) => {
        const name = resolveRole?.(id)?.name;

        return wrapName(name ? `@${name}` : mention);
      })
      .replace(/<#(\d+)>/g, (mention: string, id: string) => {
        const name = resolveChannel?.(id)?.name;

        return wrapName(name ? `#${name}` : mention);
      })
      .replace(/<a?(:\w+:)\d+>/g, '$1');
  };

  return content
    .split(CODE)
    .map((part) => (CODE.test(part) ? part : replaceMentions(part)))
    .join('');
};
