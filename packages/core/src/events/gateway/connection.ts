import type { ReadyPayload, ReadySupplementalPayload } from '@core/gateway/normalize';

export interface ConnectionEvents {
  READY: ReadyPayload;
  READY_SUPPLEMENTAL: ReadySupplementalPayload;

  /** Everything that was missed has been sent by now. */
  RESUMED: unknown;

  /** Discord dropped something this client sent, because it sent too much. */
  RATE_LIMITED: { opcode: number; retry_after: number; meta?: { guild_id?: string; nonce?: string } };
}
