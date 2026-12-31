/** For an interaction this client sent, found by its nonce. */
export interface InteractionResult {
  id: string;
  nonce?: string;
}

export interface InteractionEvents {
  INTERACTION_SUCCESS: InteractionResult;
  INTERACTION_FAILURE: InteractionResult;
}
