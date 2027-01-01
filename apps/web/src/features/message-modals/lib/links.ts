import { t } from '@discord/i18n';
import { data, defineSettings, toggle } from '@discord/settings';

const isStringList = (value: unknown): value is string[] => {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
};

export const linkSettings = defineSettings({
  id: 'links',
  title: t.APP_DIRECTORY_PROFILE_LINKS_HEADING,
  settings: {
    askBeforeLeaving: toggle({ label: t.CLIENT_SETTING_ASK_BEFORE_LEAVING, default: true }),

    /** Domains like `example.com`, and protocols like `steam:`. */
    trusted: data<string[]>({ default: [], isValid: isStringList }),
  },
});

const isWebsite = (protocol: string) => protocol === 'https:' || protocol === 'http:';

export interface LinkParts {
  /** `https:` */
  protocol: string;

  /** `https://`, or only the protocol for links like `mailto:`. With the user name if there is one. */
  origin: string;

  /** Empty for apps. */
  hostname: string;

  /** The path and everything after it. */
  rest: string;

  /** Opens an app instead of a website. */
  isApp: boolean;
}

export const splitLink = (link: string): LinkParts => {
  const { href, protocol, hostname } = new URL(link);
  const isApp = !isWebsite(protocol);
  const origin = href.startsWith(`${protocol}//`) ? `${protocol}//` : protocol;
  const address = href.slice(origin.length);

  if (isApp) {
    return { protocol, origin, hostname: '', rest: address, isApp };
  }

  // A user name in front of the domain can look like another domain, so it stays out of the bold part.
  const hostStart = address.indexOf(hostname, address.slice(0, address.search(/[/?#]|$/)).lastIndexOf('@') + 1);

  return {
    protocol,
    origin: origin + address.slice(0, hostStart),
    hostname,
    rest: address.slice(hostStart + hostname.length),
    isApp,
  };
};

/** What gets trusted: the domain of a website, or the protocol of an app. */
const getTrustKey = (link: string) => {
  const { protocol, hostname, isApp } = splitLink(link);

  return isApp ? protocol : hostname;
};

/** Discord's own websites, and those that it knows. */
const KNOWN_HOST =
  /(^|\.)(discord|discordapp|discordmerch)\.com$|^(discord\.(gg|gift|new)|media\.discordapp\.net|(open|www)\.spotify\.com)$/;

const isKnown = (key: string) => KNOWN_HOST.test(key) || linkSettings.get('trusted').includes(key);

export const isTrustedLink = (link: string) => {
  return !linkSettings.get('askBeforeLeaving') || isKnown(getTrustKey(link));
};

export const trustLink = (link: string) => {
  linkSettings.set('trusted', [...new Set([...linkSettings.get('trusted'), getTrustKey(link)])]);
};

export const openLink = (link: string) => {
  window.open(link, '_blank', 'noopener,noreferrer');
};
