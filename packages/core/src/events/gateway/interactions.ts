import type { CommandChoice, InteractionForm } from '@core/types';

/** For an interaction this client sent, found by its nonce. */
export interface InteractionResult {
  id: string;
  nonce?: string | null;
}

export interface InteractionEvents {
  /** The app has it now. */
  INTERACTION_CREATE: InteractionResult;

  INTERACTION_SUCCESS: InteractionResult;

  /** `reason_code` is 2 when the app didn't answer in time. */
  INTERACTION_FAILURE: InteractionResult & { reason_code?: number };

  INTERACTION_MODAL_CREATE: InteractionForm;
  APPLICATION_COMMAND_AUTOCOMPLETE_RESPONSE: { choices?: CommandChoice[]; nonce?: string | null };

  GUILD_APPLICATION_COMMAND_INDEX_UPDATE: { guild_id: string; version?: string };

  /** The user added an app to their account, or removed one. */
  USER_APPLICATION_UPDATE: { application_id: string };

  USER_APPLICATION_REMOVE: { application_id: string };
}
