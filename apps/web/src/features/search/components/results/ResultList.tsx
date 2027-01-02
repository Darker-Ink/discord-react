import { getSearchKey, isBlockedOrIgnored, type Channel, type Message, type SearchResults } from '@discord/core';
import { MessageActionsContext } from 'discord-mana';
import { useMemo } from 'react';
import { useLocation } from 'wouter';
import { askBeforeJump, useRequestMembers } from '@/features/messages';
import { createHighlighter, getSearchedWords } from '@/features/search/lib/highlight';
import { useSearchEntry } from '@/features/search/lib/searchStore';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useNavigation } from '@/shared/hooks/useNavigation';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { HiddenResults } from './HiddenResults';
import { ResultGroup } from './ResultGroup';

interface Group {
  channel: Channel;
  messages: Message[];
}

/** Messages after each other that are in the same channel. */
const groupByChannel = (messages: Message[], channels: Map<string, Channel>) => {
  const groups: Group[] = [];

  messages.forEach((message) => {
    const channel = channels.get(message.channel_id);
    const last = groups.at(-1);

    if (channel && last?.channel.id === channel.id) {
      last.messages.push(message);
    } else if (channel) {
      groups.push({ channel, messages: [message] });
    }
  });

  return groups;
};

export const ResultList = ({ results }: { results: SearchResults }) => {
  const { messages, channels: foundChannels, search } = results;
  const { place, filters } = search;
  const key = getSearchKey(place);

  const [, navigate] = useLocation();
  const { showsHidden = false } = useSearchEntry(key);
  const relationships = useClientStore('relationships', (state) => state);

  const channelStates = useClientStore('channels', ({ channels }) =>
    messages.map(({ channel_id: id }) => channels[id]),
  );

  const groups = useMemo(() => {
    const channels = new Map(
      [...foundChannels, ...channelStates.filter((channel) => channel !== undefined)].map((channel) => [
        channel.id,
        channel,
      ]),
    );

    const shown = messages.filter(({ author }) => showsHidden || !isBlockedOrIgnored(relationships, author.id));

    return groupByChannel(shown, channels);
  }, [messages, foundChannels, channelStates, relationships, showsHidden]);

  const words = useMemo(() => getSearchedWords(filters.content ?? ''), [filters.content]);
  const highlight = useMemo(() => createHighlighter(words), [words]);

  const jumpTo = (message: Message) => {
    const guildId = client.stores.channels.getState().channels[message.channel_id]?.guild_id;

    askBeforeJump(message, () => navigate(getChannelPath(guildId, message.channel_id, message.id)));
  };

  const actions = useNavigation('', () => {});

  useRequestMembers(place.type === 'guild' ? place.id : null, messages);

  return (
    <>
      <MessageActionsContext.Provider value={actions}>
        {groups.map(({ channel, messages: found }) => (
          <ResultGroup
            key={found[0]?.id}
            channel={channel}
            messages={found}
            words={words}
            highlight={highlight}
            onJump={jumpTo}
          />
        ))}
      </MessageActionsContext.Provider>

      <HiddenResults searchKey={key} messages={messages} />
    </>
  );
};
