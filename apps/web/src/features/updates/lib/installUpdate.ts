import { intl, t } from '@discord/i18n';
import { defineConfirm } from '@/features/modals';
import { client } from '@/shared/lib/client';

const install = () => {
  if (window.desktop) {
    window.desktop.updates.install();
  } else {
    location.reload();
  }
};

const confirmLeavingVoice = defineConfirm(() => ({
  title: intl.string(t.UPDATE_DURING_CALL_TITLE),
  subtitle: intl.string(t.UPDATE_DURING_CALL_BODY),
  confirmText: intl.string(t.UPDATE_DURING_CALL_CONTINUE),
  cancelText: intl.string(t.CANCEL),
  variant: 'critical-primary',
  onConfirm: install,
}));

export const installUpdate = () => {
  if (client.stores.ownVoice.getState().channelId === null) {
    install();
  } else {
    confirmLeavingVoice.open({});
  }
};
