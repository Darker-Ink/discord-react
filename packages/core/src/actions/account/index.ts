import type { ActionContext } from '@core/actions/context';
import { createAuthSessionActions } from './authSessions';
import { createContactActions } from './contact';
import { createMfaActions } from './mfa';
import { createPrivacyActions } from './privacy';
import { createProfileActions } from './profile';

export type { AuthSession } from './authSessions';
export type { PhoneChangeReason } from './contact';
export type { BackupCode, BackupCodeNonces, MfaAnswer, SecurityKey, SecurityKeySetup } from './mfa';
export type { AccountStanding, Consents, DataRequest, EmailSettings } from './privacy';
export type { AccountChanges, MemberIdentityChanges, ProfileChanges, RecentAvatar } from './profile';

export const createAccountActions = (context: ActionContext) => ({
  ...createProfileActions(context),
  ...createContactActions(context),
  ...createMfaActions(context),
  ...createAuthSessionActions(context),
  ...createPrivacyActions(context),
});
