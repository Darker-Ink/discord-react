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
    title: 'Hold Up!',
    subtitle: "You're about to open this link in an external browser. Do you want to continue?",
    size: 'md',
    confirmText: 'Continue',
    variant: 'primary',
    setting: 'openInBrowser',
    settingLabel: "Open and don't bother me again.",
    onConfirm: () => openLink(url),
  })),

  noAccessToLink: defineAlert(({ kind = 'channel' }: { kind?: 'user' | 'channel' }) => ({
    title: "You don't have access to this link.",
    subtitle:
      kind === 'user'
        ? "This link is to a user you don't have access to."
        : "This link is to a server or channel you don't have access to.",
  })),
};
