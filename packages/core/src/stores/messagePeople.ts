import type { RawMember } from '@core/gateway/normalize';
import type { Message, User } from '@core/types';

interface Resolved {
  users?: Record<string, User>;
  members?: Record<string, RawMember>;
}

/** People who get a mention come with their member, but only when the message is new. */
type MentionedUser = User & { member?: RawMember };

/** What the options of a command point to. Their members come without a user. */
const getResolved = ({ resolved }: Message) => (resolved ?? {}) as Resolved;

/** The members that come with a message, without the ones of webhooks, who only look like a user. */
export const getMessageMembers = (message: Message): RawMember[] => {
  const { author, member, mentions = [], webhook_id: webhookId } = message;
  const { members = {} } = getResolved(message);

  return [
    ...(member && !webhookId ? [{ ...member, user_id: author.id }] : []),
    ...(mentions as MentionedUser[]).flatMap((user) => (user.member ? [{ ...user.member, user_id: user.id }] : [])),
    ...Object.entries(members).map(([userId, resolvedMember]) => ({ ...resolvedMember, user_id: userId })),
  ];
};

/** Everyone that a message shows. Webhooks only look like a user. */
export const getMessageUsers = (message: Message): User[] => {
  const { author, mentions = [], webhook_id: webhookId } = message;
  const { users = {} } = getResolved(message);
  const mentioned = (mentions as MentionedUser[]).map(({ member: _member, ...user }) => user);

  return [...(webhookId ? [] : [author]), ...mentioned, ...Object.values(users)];
};
