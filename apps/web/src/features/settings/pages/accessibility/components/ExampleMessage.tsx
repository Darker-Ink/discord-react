import { Message, renderMessageMarkdown, type APIMessage, type MessageResolvers } from 'discord-mana';

const EXAMPLE_ROLE = { id: '1', name: '', color: 0xdd80f4, position: 1 };

const resolvers = {
  resolveMember: () => ({ roles: [EXAMPLE_ROLE.id] }),
  resolveRole: () => EXAMPLE_ROLE,
} as unknown as MessageResolvers;

interface ExampleMessageProps {
  message: APIMessage;
}

/** A message from the user, in the color of a made up role. */
export const ExampleMessage = ({ message }: ExampleMessageProps) => (
  <Message message={message} resolvers={resolvers} renderMarkdown={renderMessageMarkdown} />
);
