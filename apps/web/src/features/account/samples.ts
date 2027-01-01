import { sampleUsers, type ModalSamples } from '@/features/modal-gallery';
import type { CropShapeName } from '@/shared/components/ImageCropper';
import { client } from '@/shared/lib/client';
import type { MfaChallenge, MfaMethodType } from './lib/mfa';
import { requestMfa } from './lib/requestMfa';
import { accountModals } from './modals';
import { recentAvatarsStore } from './lib/recentAvatarsStore';
import { toolSamples } from './toolSamples';

const user = { ...sampleUsers.me, email: 'someone@example.com', phone: '+15551234567', verified: true };

const noop = () => {};

const backupCodes = ['a1b2c3d4', 'e5f6g7h8', 'i9j0k1l2'].map((code) => ({ code, consumed: false }));

const createChallenge = (...types: MfaMethodType[]): MfaChallenge => ({
  ticket: 'ticket',
  methods: types.map((type) => ({ type })),
});

const askMfa = (...types: MfaMethodType[]) => requestMfa(createChallenge(...types)).catch(noop);

const securityKey = { id: '1', name: 'My Key' };
const securityKeySetup = { ticket: 'ticket', challenge: '{}' };

/** Not square and not symmetric, so cropping and rotating show. */
const createSampleImage = async () => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;

  canvas.width = 1200;
  canvas.height = 700;

  ['#5b8def', '#e667af', '#4dab6d', '#d98c3f'].forEach((color, index) => {
    context.fillStyle = color;
    context.fillRect((index % 2) * 600, Math.floor(index / 2) * 350, 600, 350);
  });

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));

  return new File([blob!], 'squares.png', { type: 'image/png' });
};

const cropSample = async (shape: CropShapeName, onCrop: () => unknown = noop) => {
  return accountModals.cropImage.open({ file: await createSampleImage(), shape, onCrop });
};

const recentAvatars = ['1', '2', '3'].map((id) => ({ id, storage_hash: id, description: `cat ${id}.png` }));

const openSelectAvatar = (loadedAt: number) => {
  recentAvatarsStore.setState({ avatars: loadedAt ? recentAvatars : [], loadedAt, error: undefined, isLoading: false });

  return accountModals.selectImage.open({ shape: 'avatar', onSelect: noop, pickGif: async () => null });
};

export const samples: ModalSamples = {
  title: 'Account',
  modals: {
    'Log out': () => accountModals.logOut.open(),

    'Change username': () => accountModals.changeUsername.open({ user }),

    'Change email': () => accountModals.changeEmail.open({ user }),
    'Change email, code': () => accountModals.changeEmail.open({ user, initialStep: 'code' }),
    'Change email, reason': () => accountModals.changeEmail.open({ user, initialStep: 'reason' }),
    'Change email, scam warning': () => accountModals.changeEmail.open({ user, initialStep: 'warning' }),
    'Change email, new email': () => accountModals.changeEmail.open({ user, initialStep: 'email' }),
    'Change email, done': () => accountModals.changeEmail.open({ user, initialStep: 'done' }),
    'Verify email': () => accountModals.verifyEmail.open({ email: user.email }),

    'Email code': () =>
      accountModals.emailCode.open({
        onSubmit: client.account.verifyEmailCode,
        onResend: client.account.sendEmailCode,
      }),

    'Change password': () => accountModals.changePassword.open(),
    'Change password, required': () => accountModals.changePassword.open({ isRequired: true }),
    'Confirm with password': () => accountModals.confirmPassword.open({ title: 'Enter Your Password', onSubmit: noop }),
    'Disable account': () => accountModals.disableAccount.open(),
    'Delete account': () => accountModals.deleteAccount.open(),
    'Delete unclaimed account': () => accountModals.deleteUnclaimedAccount.open(),
    'You own servers': () => accountModals.ownsServers.open(),
    'You own teams': () => accountModals.ownsTeams.open(),

    'Multi-factor, authenticator': () => askMfa('totp', 'sms', 'webauthn', 'backup', 'password'),
    'Multi-factor, SMS': () => askMfa('sms', 'totp'),
    'Multi-factor, security key': () => askMfa('webauthn', 'totp'),
    'Multi-factor, backup code': () => askMfa('backup', 'totp'),
    'Multi-factor, password': () => askMfa('password'),

    'Enable authenticator app': () => accountModals.enableTotp.open({ user, onEnabled: noop }),

    'Save backup codes': () =>
      accountModals.saveBackupCodes.open({ user, codes: backupCodes, method: 'totp', onAddPasskey: noop }),

    'Save backup codes, security key': () =>
      accountModals.saveBackupCodes.open({ user, codes: backupCodes, method: 'securityKey' }),

    'View backup codes': () => accountModals.viewBackupCodes.open({ onCodes: noop }),
    'Remove authenticator app': () => accountModals.removeTotp.open({ isLastMethod: true }),
    'Remove SMS authentication': () => accountModals.removeMfaSms.open(),

    'Add security key': () => accountModals.addSecurityKey.open({ setup: securityKeySetup, onAdded: noop }),

    'Add security key, name': () =>
      accountModals.addSecurityKey.open({ setup: securityKeySetup, onAdded: noop, initialStep: 'name' }),

    'Rename security key': () => accountModals.renameSecurityKey.open({ securityKey }),
    'Remove last security key': () => accountModals.removeLastSecurityKey.open({ securityKey }),

    'Add phone number': () => accountModals.addPhone.open(),
    'Phone verified, email next': () => accountModals.phoneVerified.open(),
    'New terms': () => accountModals.agreements.open({}, { dismissable: true, onCloseRequest: undefined }),
    'Limited access': () => accountModals.limitedAccess.open(),
    'Add phone number, code': () => accountModals.addPhone.open({ initialStep: 'code' }),
    'Edit phone number': () => accountModals.editPhone.open({ user, onEdit: noop, onRemove: noop }),
    'Remove phone number': () => accountModals.removePhone.open({ hasMfaSms: true }),

    'Select avatar': () => openSelectAvatar(Date.now()),
    'Select avatar, avatars not loaded yet': () => openSelectAvatar(0),

    'Select server icon': () =>
      accountModals.selectImage.open({
        shape: 'guildIcon',
        pickGif: async () => null,
        maxSize: 50_000,
        hint: 'We recommend an image of at least 512x512.',
        onSelect: noop,
      }),

    'Remove avatar': () =>
      accountModals.removeAvatar.open({ userId: user.id, avatar: recentAvatars[0], onRemove: async () => {} }),

    'Crop avatar': () => cropSample('avatar'),
    'Crop avatar, applying': () => cropSample('avatar', () => new Promise(noop)),
    'Crop server icon': () => cropSample('guildIcon'),
    'Crop banner': () => cropSample('banner'),

    'Change hardware acceleration': () =>
      accountModals.changeHardwareAcceleration.open({ isEnabled: false, onConfirm: noop }),

    'Change debug logging': () => accountModals.changeDebugLogging.open({ onConfirm: noop }),
    'Restart required': () => accountModals.restartRequired.open({ onConfirm: noop }),
    'Use system screen picker': () => accountModals.systemScreenPicker.open({ onConfirm: noop }),
    'Limited push to talk': () => accountModals.limitedPushToTalk.open({ onDownload: noop }),

    'Direct messages from servers': () =>
      accountModals.directMessagesDefault.open({ onNewServersOnly: noop, onAllServers: noop }),

    'Message requests': () => accountModals.messageRequestsDefault.open({ onNewServersOnly: noop, onAllServers: noop }),

    'Reconnect for persistent codes': () =>
      accountModals.reconnectForPersistentCodes.open({ isEnabled: true, onConfirm: noop }),

    'Deauthorize app': () =>
      accountModals.deauthorizeApp.open({
        application: { id: '1', name: 'Rythm' },
        scopes: [],
        onConfirm: () => client.applications.deauthorize('1'),
      }),

    'Claim account': () => accountModals.claimAccount.open(),

    ...toolSamples,
  },
};
