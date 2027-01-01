import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, defineModal, type ModalOpener } from '@/features/modals';
import { isTrustedLink, openLink } from './links';

interface LinkProps {
  url: string;
}

const linkWarning = defineModal(() =>
  import('@/features/message-modals/components/LinkWarningModal').then((module) => module.LinkWarningModal),
);

/** Opens a link they trust right away, and asks about the others. */
const leaveDiscord: ModalOpener<LinkProps> = {
  open: async (props, options) => {
    if (!isTrustedLink(props.url)) {
      return linkWarning.open(props, options);
    }

    openLink(props.url);

    return null;
  },
};

export const linkModals = {
  leaveDiscord,

  dangerousLink: defineModal(() =>
    import('@/features/message-modals/components/DangerousLinkModal').then((module) => module.DangerousLinkModal),
  ),

  dangerousDownload: defineModal(() =>
    import('@/features/message-modals/components/DangerousDownloadModal').then(
      (module) => module.DangerousDownloadModal,
    ),
  ),

  /** For the desktop app, when something outside of it wants to open a link. */
  openInBrowser: defineConfirm(({ url }: LinkProps) => ({
    title: intl.string(t.OVERLAY_LINK_ALERT_TITLE),
    subtitle: intl.string(t.OVERLAY_LINK_ALERT_BODY),
    size: 'md',
    confirmText: intl.string(t.CONTINUE),
    variant: 'primary',
    setting: 'openInBrowser',
    settingLabel: intl.string(t.OVERLAY_LINK_ALERT_SECONDARY),
    onConfirm: () => openLink(url),
  })),

  noAccessToLink: defineAlert(({ kind = 'channel' }: { kind?: 'user' | 'channel' }) => ({
    title: intl.string(t.INACCESSIBLE_CHANNEL_LINK_TITLE),

    subtitle:
      kind === 'user'
        ? intl.string(t.INACCESSIBLE_USER_LINK_SUBTITLE)
        : intl.string(t.INACCESSIBLE_CHANNEL_LINK_SUBTITLE),

    isButtonFocused: false,
  })),
};
