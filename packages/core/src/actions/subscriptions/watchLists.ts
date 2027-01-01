import type { ActionContext } from '@core/actions/context';
import { SECOND } from '@core/constants';
import type { RowRange } from '@core/memberLists';
import { isIntact } from '@core/memberLists/isIntact';
import { getMemberListId } from '@core/permissions';

/** Rows can be on their way, and a busy list changes all the time. */
const CHECK_DELAY = SECOND;

/** If loading it again doesn't help, there's no hurry to try that once more. */
const REPAIR_INTERVAL = 30 * SECOND;

interface SubscribedRows {
  getRanges: (guildId: string) => Record<string, RowRange[]>;

  /** Asks for the rows again. */
  reload: (guildId: string) => void;
}

/**
 * Changes of a member list only make sense on top of the ones before. When the gateway leaves one out, people are there
 * twice or in the wrong group from then on, so broken lists are loaded again.
 */
export const watchLists = ({ dispatcher, stores }: ActionContext, { getRanges, reload }: SubscribedRows) => {
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const repairedAt = new Map<string, number>();

  const check = (guildId: string, listId: string) => {
    const key = `${guildId}:${listId}`;
    const guild = stores.guilds.getState().guilds[guildId];
    const list = stores.memberLists.getState().lists[guildId]?.[listId];
    const { channels } = stores.channels.getState();

    timers.delete(key);

    if (!guild || !list || Date.now() - (repairedAt.get(key) ?? 0) < REPAIR_INTERVAL) {
      return;
    }

    const isBroken = Object.entries(getRanges(guildId)).some(([channelId, ranges]) => {
      const channel = channels[channelId];

      return channel && getMemberListId(guild, channel) === listId && !isIntact(list, ranges);
    });

    if (isBroken) {
      repairedAt.set(key, Date.now());
      reload(guildId);
    }
  };

  dispatcher.subscribe('GUILD_MEMBER_LIST_UPDATE', ({ guild_id: guildId, id }) => {
    const key = `${guildId}:${id}`;

    if (!timers.has(key)) {
      timers.set(
        key,
        setTimeout(() => check(guildId, id), CHECK_DELAY),
      );
    }
  });

  dispatcher.subscribe('LOGOUT', () => {
    timers.forEach((timer) => clearTimeout(timer));
    timers.clear();
    repairedAt.clear();
  });
};
