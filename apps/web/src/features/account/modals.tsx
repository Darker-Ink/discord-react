import { defineModal } from '@/features/modals';
import {
  deleteUnclaimedAccount,
  limitedAccess,
  logOutConfirm,
  ownsServers,
  ownsTeams,
  phoneVerified,
} from './lib/accountConfirms';
import { deauthorizeAppConfirm, removeAppConfirm } from './lib/deauthorizeApp';
import * as imageModals from './lib/imageModals';
import {
  confirmPassword,
  deleteAccountConfirm,
  disableAccountConfirm,
  removeMfaSmsConfirm,
  removePhoneConfirm,
  viewBackupCodes,
} from './lib/passwordConfirms';
import { mfaModal } from './lib/requestMfa';
import * as privacyAlerts from './lib/privacyAlerts';
import { removeLastSecurityKey, removeTotp } from './lib/securityConfirms';
import * as settingsConfirms from './lib/settingsConfirms';
import * as toolModals from './lib/toolModals';

export const accountModals = {
  ...imageModals,
  ...settingsConfirms,

  limitedPushToTalk: defineModal(() =>
    import('./components/question/LimitedPushToTalkModal').then((module) => module.LimitedPushToTalkModal),
  ),

  ...toolModals,
  ...privacyAlerts,

  requestData: defineModal(() =>
    import('./components/privacy/DataRequestModal').then((module) => module.DataRequestModal),
  ),

  turnOffUsageData: defineModal(() =>
    import('./components/privacy/ConsentModals').then((module) => module.TurnOffUsageDataModal),
  ),

  turnOffPersonalization: defineModal(() =>
    import('./components/privacy/ConsentModals').then((module) => module.TurnOffPersonalizationModal),
  ),

  consentsFailed: defineModal(() =>
    import('./components/privacy/ConsentModals').then((module) => module.ConsentsFailedModal),
  ),

  logOut: logOutConfirm,
  deauthorizeApp: deauthorizeAppConfirm,
  removeApp: removeAppConfirm,

  directMessagesDefault: defineModal(() =>
    import('./components/question/ServerDefaultModals').then((module) => module.DirectMessagesDefaultModal),
  ),

  messageRequestsDefault: defineModal(() =>
    import('./components/question/ServerDefaultModals').then((module) => module.MessageRequestsDefaultModal),
  ),

  claimAccount: defineModal(() =>
    import('./components/claim/ClaimAccountModal').then((module) => module.ClaimAccountModal),
  ),

  changeUsername: defineModal(() =>
    import('./components/ChangeUsernameModal').then((module) => module.ChangeUsernameModal),
  ),

  changeEmail: defineModal(() =>
    import('./components/email/ChangeEmailModal').then((module) => module.ChangeEmailModal),
  ),

  verifyEmail: defineModal(() =>
    import('./components/email/VerifyEmailModal').then((module) => module.VerifyEmailModal),
  ),

  emailCode: defineModal(() => import('./components/email/EmailCodeModal').then((module) => module.EmailCodeModal)),

  changePassword: defineModal(() =>
    import('./components/password/ChangePasswordModal').then((module) => module.ChangePasswordModal),
  ),

  confirmPassword,

  disableAccount: disableAccountConfirm,
  deleteAccount: deleteAccountConfirm,
  deleteUnclaimedAccount,
  ownsServers,
  ownsTeams,
  limitedAccess,
  phoneVerified,

  // Closing it is up to Discord.
  agreements: defineModal(
    () => import('./components/required/AgreementsModal').then((module) => module.AgreementsModal),
    { dismissable: false, onCloseRequest: () => {} },
  ),

  /** To get a token from it, use `requestMfa`. */
  mfa: mfaModal,

  /** `setUpTotp` and `setUpSecurityKey` open these in the right order. */
  enableTotp: defineModal(() =>
    import('./components/security/EnableTotpModal').then((module) => module.EnableTotpModal),
  ),

  addSecurityKey: defineModal(() =>
    import('./components/security/AddSecurityKeyModal').then((module) => module.AddSecurityKeyModal),
  ),

  // Escape would skip the question about closing it without the codes.
  saveBackupCodes: defineModal(
    () => import('./components/security/SaveBackupCodesModal').then((module) => module.SaveBackupCodesModal),
    { onCloseRequest: () => {} },
  ),

  renameSecurityKey: defineModal(() =>
    import('./components/security/RenameSecurityKeyModal').then((module) => module.RenameSecurityKeyModal),
  ),

  removeLastSecurityKey,
  removeTotp,
  removeMfaSms: removeMfaSmsConfirm,
  viewBackupCodes,

  addPhone: defineModal(() => import('./components/phone/AddPhoneModal').then((module) => module.AddPhoneModal)),
  editPhone: defineModal(() => import('./components/phone/EditPhoneModal').then((module) => module.EditPhoneModal)),
  removePhone: removePhoneConfirm,
};
