import { intl, t } from '@discord/i18n';
import { BrowserIcon, LinkExternalSmallIcon, LinkIcon, MenuItem, showToast } from 'discord-mana';
import { followLink } from '@/features/links';

const IMAGE_ENDING = /\.(png|jpe?g|webp|avif|bmp|svg)$/i;
const MEDIA_ENDING = /\.(png|jpe?g|webp|avif|bmp|svg|gif|mp4|webm|mov)$/i;
const EMOJI_PATH = /^\/emojis\/\d+\./;

const copyAddress = async (address: string) => {
  await navigator.clipboard.writeText(address);
  showToast({ text: intl.string(t.COPIED_LINK), variant: 'success' });
};

const getLinkLabels = ({ hostname, pathname }: URL) => {
  if (hostname === 'cdn.discordapp.com' && IMAGE_ENDING.test(pathname)) {
    return { copy: t.COPY_IMAGE_LINK, open: t.OPEN_IMAGE_LINK };
  }

  if (MEDIA_ENDING.test(pathname)) {
    return { copy: t.COPY_MEDIA_LINK, open: t.OPEN_MEDIA_LINK };
  }

  return { copy: t.COPY_LINK, open: t.OPEN_LINK };
};

const renderContactItem = ({ protocol, pathname }: URL) => {
  if (protocol !== 'mailto:' && protocol !== 'tel:') {
    return null;
  }

  return (
    <MenuItem
      id="copy-native-contact"
      label={intl.string(protocol === 'mailto:' ? t.COPY_EMAIL_ADDRESS : t.COPY_PHONE_NUMBER)}
      action={() => void copyAddress(pathname)}
    />
  );
};

interface LinkOptions {
  /** What the link says in the page. */
  label?: string;

  isDeveloper: boolean;
}

/** Only in the desktop app, like the other items for pages. */
export const renderLinkItems = (link: string | null, { label = '', isDeveloper }: LinkOptions) => {
  if (!window.desktop || !link || !URL.canParse(link) || /^(data|blob):/.test(link)) {
    return null;
  }

  const url = new URL(link);

  if (!isDeveloper && EMOJI_PATH.test(url.pathname)) {
    return null;
  }

  const labels = getLinkLabels(url);

  return (
    <>
      <MenuItem
        id="copy-native-link"
        label={intl.string(labels.copy)}
        leadingAccessory={{ type: 'icon', icon: LinkIcon }}
        action={() => void copyAddress(link)}
      />

      {renderContactItem(url)}

      <MenuItem
        id="open-native-link"
        label={intl.string(labels.open)}
        leadingAccessory={{ type: 'icon', icon: BrowserIcon }}
        trailingIndicator={{ type: 'icon', icon: LinkExternalSmallIcon }}
        action={(event) => followLink(event, { href: link, trusted: label === link, shouldConfirm: true })}
      />
    </>
  );
};
