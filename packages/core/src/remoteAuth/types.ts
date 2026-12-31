/** Who scanned the code. */
export interface RemoteAuthUser {
  id: string;
  discriminator: string;
  avatar: string | null;
  username: string;
}

export type RemoteAuthState =
  | { step: 'connecting' }

  /** `url` goes into the QR code. */
  | { step: 'ready'; url: string }

  /** The user has to confirm it on their phone. */
  | { step: 'scanned'; user: RemoteAuthUser }
  | { step: 'logging-in' };

/** What Discord sends. */
export type RemoteAuthPayload =
  | { op: 'hello'; heartbeat_interval: number; timeout_ms: number }
  | { op: 'nonce_proof'; encrypted_nonce: string }
  | { op: 'pending_remote_init'; fingerprint: string }
  | { op: 'pending_ticket'; encrypted_user_payload: string }
  | { op: 'pending_login'; ticket: string }
  | { op: 'heartbeat_ack' }
  | { op: 'cancel' };
