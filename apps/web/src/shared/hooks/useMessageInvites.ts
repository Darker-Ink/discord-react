import { APIError, getInviteState, type Invite, type Message } from '@discord/core';
import { CodedLinkTypes, getMessageCodedLinks, type MessageResolvers } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { useClientStore } from './useClientStore';

/** discord-mana describes the same invites with types of its own. */
type EmbedInvite = ReturnType<NonNullable<MessageResolvers['getInvite']>>;

const { currentUser, guilds, invites, members } = client.stores;

/** The cards want the answer as Discord gives it: nothing while it loads, null for links that don't work. */
const readInvite = (key: string) => {
  const loadable = invites.getState().invites[key];
  const state = getInviteState(loadable);

  if (state === 'loading' || state === 'loaded') {
    return loadable?.value;
  }

  return state === 'banned' && loadable?.error instanceof APIError ? { code: loadable.error.code } : null;
};

const describeViewer = (guildId: string, known: (Invite | undefined)[]) => {
  const own = members.getState().members[guildId]?.[currentUser.getState().user?.id ?? ''];
  const invite = known.find((candidate) => candidate?.guild?.id === guildId);

  return {
    isMember: guildId in guilds.getState().guilds,
    inviteKey: invite?.code,
    roles: own?.roles,
    inviteRoleIds: invite?.roles?.map(({ id }) => id),
  };
};

/** Loads what the invite links in a message are for, which the cards under it show. */
export const useMessageInvites = (message: Message) => {
  const keys = useMemo(
    () => getMessageCodedLinks(message).flatMap(({ type, code }) => (type === CodedLinkTypes.INVITE ? [code] : [])),
    [message],
  );

  const loadables = useClientStore('invites', (state) => keys.map((key) => state.invites[key]));

  const joined = useClientStore('guilds', (state) =>
    loadables.map(({ value } = { isLoading: true }) => state.guilds[value?.guild?.id ?? ''] !== undefined),
  );

  useEffect(() => {
    keys.forEach((key) => void client.invites.load(key));
  }, [keys]);

  return useMemo(
    (): Pick<MessageResolvers, 'getInvite' | 'getGuildViewerState'> => ({
      getInvite: (code) => readInvite(keys.find((key) => key.split('?')[0] === code) ?? code) as EmbedInvite,

      getGuildViewerState: (guildId) =>
        describeViewer(
          guildId,
          loadables.map((loadable) => loadable?.value),
        ),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- joining changes what the viewer can do.
    [keys, loadables, joined],
  );
};
