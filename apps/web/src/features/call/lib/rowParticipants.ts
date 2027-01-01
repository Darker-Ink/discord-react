import type { CallUser } from '@discord/core';
import { TILE_GAP } from './gridLayout';
import { TILE_RATIO } from './tileSize';
import { getLastSpoken } from './lastSpoken';
import type { TileParticipant } from './types';

/** In pixels. */
export const ROW_TILE_HEIGHT = 112;

const TILE_WIDTH = TILE_RATIO * ROW_TILE_HEIGHT + TILE_GAP;
const MIN_TILE_WIDTH = 124;
const MAX_TILES = 12;

/** Someone who stopped to talk keeps their place for a while, in milliseconds. */
export const SPOKEN_TIMEOUT = 10_000;

export interface Row {
  participants: TileParticipant[];
  tileWidth: number;
}

/** Where everyone was before, so that they don't jump around. */
export const createPlaces = () => {
  let places = new Map<string, number>();

  return {
    get: (id: string) => places.get(id),

    save: ({ participants }: Row) => {
      const users = participants.filter(({ kind }) => kind === 'user');

      places = new Map(users.map(({ id }, place) => [id, place]));
    },
  };
};

interface RowOptions {
  participants: TileParticipant[];
  ownUserId: string | null;

  /** What the whole row gets, in pixels. */
  width: number;

  isSpeaking: (userId: string) => boolean;

  places: ReturnType<typeof createPlaces>;
}

/** People who talk come first, then the ones who just did, then cameras. */
const getRank = ({ userId, hasVideo }: CallUser, isSpeaking: RowOptions['isSpeaking'], now: number) => {
  if (isSpeaking(userId)) {
    return 0;
  }

  return now - getLastSpoken(userId) < SPOKEN_TIMEOUT ? 1 : hasVideo ? 2 : 3;
};

const sortUsers = (users: CallUser[], isSpeaking: RowOptions['isSpeaking']) => {
  const now = Date.now();
  const keys = new Map(users.map((user) => [user, [getRank(user, isSpeaking, now), -getLastSpoken(user.userId)]]));

  return users.toSorted((a, b) => {
    const [rankA, spokenA] = keys.get(a) ?? [];
    const [rankB, spokenB] = keys.get(b) ?? [];

    return rankA - rankB || spokenA - spokenB || a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });
};

/** Puts everyone back where they were, and the new ones in what's left. */
const keepPlaces = (users: CallUser[], places: RowOptions['places']) => {
  const row = new Map<number, CallUser>();
  const others: CallUser[] = [];

  for (const user of users) {
    const place = places.get(user.id);

    if (place !== undefined && place < users.length && !row.has(place)) {
      row.set(place, user);
    } else {
      others.push(user);
    }
  }

  return users.map((_, place) => row.get(place) ?? others.shift()).filter((user) => user !== undefined);
};

/** Who's in the row next to the large tile. The user's own camera is always the last one. */
export const getRow = ({ participants, ownUserId, width, isSpeaking, places }: RowOptions): Row => {
  const users = participants.filter((participant) => participant.kind === 'user');
  const streams = participants.filter((participant) => participant.kind === 'stream');
  const own = users.find(({ userId, hasVideo }) => userId === ownUserId && hasVideo);

  const sorted = sortUsers(
    users.filter((user) => user !== own),
    isSpeaking,
  );

  const space = (own ? width - TILE_WIDTH - TILE_GAP : width) - TILE_GAP;
  const room = Math.floor(space / (MIN_TILE_WIDTH + TILE_GAP));
  const count = Math.max(0, Math.min(room, MAX_TILES, participants.length));
  const shownStreams = streams.slice(0, count);
  const shownUsers = keepPlaces(sorted.slice(0, count - shownStreams.length), places);

  return {
    participants: [...shownStreams, ...shownUsers, ...(own ? [own] : [])],
    tileWidth: Math.min(space / count - TILE_GAP, TILE_WIDTH),
  };
};
