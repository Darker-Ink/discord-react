/** The ones that are handled in a special way. https://docs.discord.food/topics/errors#json-error-codes */
export const ErrorCode = {
  AccountScheduledForDeletion: 20011,
  AccountDisabled: 20013,
  Unauthorized: 40001,
  PhoneVerificationRequired: 70007,
} as const;
