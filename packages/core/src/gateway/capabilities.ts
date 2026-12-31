/**
 * What changes for each is explained in https://docs.discord.food/gateway/using-gateway#gateway-capabilities.
 * `normalize` handles the shapes these give, so change them together.
 */
const CAPABILITIES = {
  LazyUserNotes: 1 << 0,
  VersionedReadStates: 1 << 2,
  VersionedUserGuildSettings: 1 << 3,
  DedupeUserObjects: 1 << 4,
  PrioritizedReadyPayload: 1 << 5,
  MultipleGuildExperimentPopulations: 1 << 6,
  NonChannelReadStates: 1 << 7,
  AuthTokenRefresh: 1 << 8,
  UserSettingsProto: 1 << 9,
  ClientStateV2: 1 << 10,
  AutoCallConnect: 1 << 12,
  DebounceMessageReactions: 1 << 13,
  PassiveGuildUpdateV2: 1 << 14,
};

export const ALL_CAPABILITIES = Object.values(CAPABILITIES).reduce((all, capability) => all | capability, 0);
