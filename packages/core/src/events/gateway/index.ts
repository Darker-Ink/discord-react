import type { ChannelEvents } from './channels';
import type { ConnectionEvents } from './connection';
import type { ExpressionEvents } from './expressions';
import type { GuildEvents } from './guilds';
import type { InteractionEvents } from './interactions';
import type { MemberEvents } from './members';
import type { MessageEvents } from './messages';
import type { ScheduledEventEvents } from './scheduledEvents';
import type { ThreadEvents } from './threads';
import type { UnreadEvents } from './unreads';
import type { UserEvents } from './users';
import type { VoiceEvents } from './voice';

export type * from './channels';
export type * from './connection';
export type * from './expressions';
export type * from './guilds';
export type * from './interactions';
export type * from './members';
export type * from './messages';
export type * from './scheduledEvents';
export type * from './threads';
export type * from './unreads';
export type * from './users';
export type * from './voice';

/** Events that accounts get differently from bots, and ones that bots never get. */
export interface AccountEvents
  extends
    ConnectionEvents,
    GuildEvents,
    ExpressionEvents,
    MemberEvents,
    ChannelEvents,
    ScheduledEventEvents,
    ThreadEvents,
    MessageEvents,
    InteractionEvents,
    UnreadEvents,
    UserEvents,
    VoiceEvents {}
