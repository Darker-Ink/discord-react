import type { ActionContext } from '@core/actions/context';
import { LONGEST_TIMEOUT } from '@core/constants';
import { followStore } from '@core/lib';
import type { Member } from '@core/types';

interface Timeout {
  guildId: string;
  userId: string;
  end: number;
}

const getEnd = ({ communication_disabled_until: until }: Member) => (until ? Date.parse(until) : 0);

/** Timeouts end without an event, so this updates what's shown. */
export const watchTimeouts = ({ dispatcher, stores }: ActionContext) => {
  const timeouts = new Map<string, Timeout>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const schedule = () => {
    clearTimeout(timer);

    const next = Math.min(...[...timeouts.values()].map(({ end }) => end));

    if (Number.isFinite(next)) {
      timer = setTimeout(endTimeouts, Math.min(Math.max(next - Date.now(), 0) + 1, LONGEST_TIMEOUT));
    }
  };

  const endTimeouts = () => {
    const ended = [...timeouts].filter(([, { end }]) => end <= Date.now());

    for (const [key, { guildId, userId }] of ended) {
      timeouts.delete(key);
      dispatcher.dispatch('MEMBER_TIMEOUT_END', { guildId, userId });
    }

    schedule();
  };

  /** Whether something changed. */
  const update = (guildId: string, userId: string, end: number) => {
    const key = `${guildId}:${userId}`;

    if (end <= Date.now()) {
      return timeouts.delete(key);
    }

    if (timeouts.get(key)?.end === end) {
      return false;
    }

    timeouts.set(key, { guildId, userId, end });

    return true;
  };

  /** Only looks at members who changed, there can be thousands. */
  followStore(stores.members, ({ members }, { members: previous }) => {
    let hasChanged = false;

    for (const [guildId, guildMembers] of Object.entries(members)) {
      if (guildMembers === previous[guildId]) {
        continue;
      }

      for (const [userId, member] of Object.entries(guildMembers)) {
        if (member !== previous[guildId]?.[userId]) {
          hasChanged = update(guildId, userId, getEnd(member)) || hasChanged;
        }
      }
    }

    if (hasChanged) {
      schedule();
    }
  });
};
