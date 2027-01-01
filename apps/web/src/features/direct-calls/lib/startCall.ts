import { ChannelType, isBlocked, isFriend, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';
import { openConversation } from '@/features/dms';
import { addFriend } from '@/features/users';
import { voiceModals } from '@/features/voice/modals';
import { client } from '@/shared/lib/client';
import type { Person } from '@/shared/lib/names';

interface CallOptions {
  /** With the camera on. */
  video?: boolean;

  /** Starts it without calling anyone. */
  isQuiet?: boolean;
}

const notFriends = defineConfirm(({ user }: { user: Person }) => ({
  title: intl.string(t.START_CALL),
  subtitle: intl.format(t.CALL_INVITE_NOT_FRIENDS, { username: user.username }),
  confirmText: intl.string(t.ADD_FRIEND_BUTTON),
  variant: 'primary',
  cancelText: intl.string(t.OKAY),
  onConfirm: () => void addFriend(user),
}));

export const callConfirm = defineConfirm(({ onConfirm }: { onConfirm: () => void }) => ({
  title: intl.string(t.CALL_USER_PROMPT_HEADER),
  subtitle: intl.string(t.CALL_USER_BODY),
  confirmText: intl.string(t.CALL_USER_CONFIRM),
  variant: 'active',
  cancelText: intl.string(t.CANCEL),
  setting: 'startCall',
  onConfirm,
}));

/** Returns whether the browser can do calls. If it can't, it says so. */
export const joinCall = (channelId: string, options?: { video?: boolean }) => {
  if (client.voice.isSupported) {
    client.voice.join(null, channelId, options);
  } else {
    void voiceModals.voiceUnsupported.open();
  }

  return client.voice.isSupported;
};

/** Joins the call of a DM or group, and calls everyone in it. */
export const startCall = async (channel: Channel, { video, isQuiet = false }: CallOptions = {}) => {
  const userId = channel.type === ChannelType.DM ? channel.recipient_ids?.[0] : undefined;
  const relationships = client.stores.relationships.getState();
  let isRingable = true;

  if (userId && isBlocked(relationships, userId)) {
    return;
  }

  // Others may still be in a server with the user that allows it.
  if (userId && !isFriend(relationships, userId)) {
    try {
      isRingable = await client.calls.isRingable(channel.id);
    } catch {
      const user = client.stores.users.getState().users[userId];

      if (user) {
        void notFriends.open({ user });
      }

      return;
    }
  }

  const isJoined = joinCall(channel.id, { video });

  if (isJoined && isRingable && !isQuiet) {
    // The call goes on without it.
    await client.calls.ring(channel.id).catch(() => undefined);
  }
};

/** Opens the DM with someone and calls them. */
export const callUser = async (userId: string, options?: CallOptions) => {
  const channelId = await openConversation(userId);
  const channel = client.stores.channels.getState().channels[channelId];

  if (channel) {
    await startCall(channel, options);
  }
};

/** From menus it asks first, since it's easy to press by accident. */
export const askToCallUser = (userId: string) => {
  void callConfirm.open({ onConfirm: () => void callUser(userId) });
};
