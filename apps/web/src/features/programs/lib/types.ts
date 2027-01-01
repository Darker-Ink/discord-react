import type { Application } from '@discord/core';

export interface Program {
  /** Of its connection. */
  id: string;

  application: Application;

  /** The events that it wants to hear about. */
  events: Set<string>;
}

export interface ProgramRequest {
  cmd: string;
  nonce?: string | null;
  evt?: string | null;
  args?: Record<string, unknown>;
}

/** Gives the answer. It throws a `ProgramError` when something's wrong with the request. */
export type Command = (program: Program, request: ProgramRequest) => unknown;
