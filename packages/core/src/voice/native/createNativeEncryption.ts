import { VoiceOpcode } from '@core/constants';
import { createMemberKeys } from '@core/voice/e2ee/createMemberKeys';
import { createEncryptionRules } from '@core/voice/e2ee/createRules';
import { readEncryptionMessage } from '@core/voice/e2ee/readMessage';
import type { Encryption, EncryptionSetup, MemberKeyChanges } from '@core/voice/e2ee/types';
import { createGuard } from './createGuard';
import type { NativeConnection } from './types';

/** The one that goes with the start of a session. */
const FIRST_TRANSITION = 0;

/** The first epoch is for a new group. */
const FIRST_EPOCH = 1;

/** The module has the keys and encrypts with them. It only needs to hear what the voice server says, and to answer. */
export const createNativeEncryption = (connection: NativeConnection, setup: EncryptionSetup): Encryption => {
  const { groupId, send, sendBinary, onFail, onChange } = setup;
  const { isAllowed, reportInvalid, resetInvalid } = createEncryptionRules(setup);
  const { guard, stop } = createGuard();

  const memberKeys = createMemberKeys();
  let state = { version: 0, epochAuthenticator: '' };

  const report = () => onChange({ ...state, memberKeys: memberKeys.get() });

  const execute = (transitionId: number) => connection.executeSecureFramesTransition(transitionId, () => undefined);

  const sendReady = (transitionId: number) => {
    if (transitionId !== FIRST_TRANSITION) {
      send(VoiceOpcode.TransitionReady, { transition_id: transitionId });
    }
  };

  const sendKeyPackage = () => {
    connection.getMLSKeyPackage(guard((data) => sendBinary(VoiceOpcode.KeyPackage, data)));
  };

  const prepareEpoch = (epoch: number, version: number) => {
    connection.prepareSecureFramesEpoch(epoch.toString(), version, groupId);

    if (epoch === FIRST_EPOCH) {
      sendKeyPackage();
    }
  };

  const start = (version: number) => {
    if (!isAllowed(version, true)) {
      return;
    }

    if (version > 0) {
      prepareEpoch(FIRST_EPOCH, version);
    } else {
      connection.prepareSecureFramesTransition(
        FIRST_TRANSITION,
        version,
        guard(() => execute(FIRST_TRANSITION)),
      );
    }
  };

  /** `retry` is for when the module couldn't use what the server sent. */
  const handleProcessed = (transitionId: number, retry: (version: number) => void) => {
    return guard((isApplied: boolean, version: number, roster?: { changes: MemberKeyChanges }) => {
      if (isApplied) {
        resetInvalid();
        memberKeys.change(roster?.changes ?? {});
        report();
        sendReady(transitionId);
      } else if (reportInvalid(transitionId)) {
        retry(version);
      }
    });
  };

  connection.setSecureFramesStateUpdateCallback(
    guard(({ version, epochAuthenticator }) => {
      state = { version, epochAuthenticator };
      report();
    }),
  );

  return {
    start,

    handleMessage: (message) => {
      readEncryptionMessage(message, {
        onExternalSender: connection.updateMLSExternalSender,

        onProposals: (data) => {
          connection.processMLSProposals(
            data,
            guard((answer) => sendBinary(VoiceOpcode.CommitWelcome, answer)),
          );
        },

        onCommit: (id, data) => connection.prepareMLSCommitTransition(id, data, handleProcessed(id, start)),
        onWelcome: (id, data) => connection.processMLSWelcome(id, data, handleProcessed(id, sendKeyPackage)),

        onTransition: ({ transition_id: id, protocol_version: version }) => {
          if (isAllowed(version, false)) {
            connection.prepareSecureFramesTransition(
              id,
              version,
              guard(() => sendReady(id)),
            );
          }
        },

        onEpoch: ({ epoch, protocol_version: version }) => {
          if (isAllowed(version, false)) {
            prepareEpoch(epoch, version);
          }
        },

        onExecute: execute,
        onFail,
      });
    },

    // The module finds out by itself who's new.
    addUser: () => undefined,

    destroy: stop,
  };
};
