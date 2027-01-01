import { VoiceCloseCode, VoiceOpcode } from '@core/constants';
import { readUint16, type VoiceMessage } from '@core/voice/gateway/message';

const TRANSITION_ID_LENGTH = 2;

export interface TransitionPayload {
  transition_id: number;
  protocol_version: number;
}

export interface EpochPayload {
  epoch: number;
  protocol_version: number;
}

interface MessageHandlers {
  onExternalSender: (data: Uint8Array) => void;
  onProposals: (data: Uint8Array) => void;
  onCommit: (transitionId: number, data: Uint8Array) => void;
  onWelcome: (transitionId: number, data: Uint8Array) => void;
  onTransition: (payload: TransitionPayload) => void;
  onEpoch: (payload: EpochPayload) => void;
  onExecute: (transitionId: number) => void;
  onFail: (code: number) => void;
}

/** Calls the handler for what a voice server says about the encryption. */
export const readEncryptionMessage = ({ op, d }: VoiceMessage, handlers: MessageHandlers) => {
  if (!(d instanceof Uint8Array)) {
    if (op === VoiceOpcode.PrepareTransition) {
      handlers.onTransition(d as TransitionPayload);
    } else if (op === VoiceOpcode.PrepareEpoch) {
      handlers.onEpoch(d as EpochPayload);
    } else if (op === VoiceOpcode.ExecuteTransition) {
      handlers.onExecute((d as Pick<TransitionPayload, 'transition_id'>).transition_id);
    }
  } else if (op === VoiceOpcode.ExternalSender) {
    handlers.onExternalSender(d);
  } else if (op === VoiceOpcode.Proposals) {
    handlers.onProposals(d);
  } else if (d.length < TRANSITION_ID_LENGTH) {
    handlers.onFail(VoiceCloseCode.InvalidEncryptionMessage);
  } else {
    const handle = op === VoiceOpcode.Welcome ? handlers.onWelcome : handlers.onCommit;

    handle(readUint16(d), d.subarray(TRANSITION_ID_LENGTH));
  }
};
