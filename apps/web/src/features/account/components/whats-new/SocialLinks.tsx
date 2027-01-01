import { intl, t } from '@discord/i18n';
import { Anchor, FacebookNeutralIcon, InstagramNeutralIcon, Text, XNeutralIcon } from 'discord-mana';
import styles from './SocialLinks.module.css';

const LINKS = [
  { name: t.TWITTER, url: 'https://twitter.com/discord', icon: XNeutralIcon },
  { name: t.FACEBOOK, url: 'https://www.facebook.com/discord/', icon: FacebookNeutralIcon },
  { name: t.INSTAGRAM, url: 'https://www.instagram.com/discord/', icon: InstagramNeutralIcon },
];

export const SocialLinks = () => (
  <div className={styles.links}>
    {LINKS.map(({ name, url, icon: Icon }) => (
      <Anchor key={url} className={styles.link} href={url} target="_blank" aria-label={intl.string(name)}>
        <Icon size="xs" color="currentColor" />
      </Anchor>
    ))}

    <Text variant="body-xs/normal">{intl.string(t.FOLLOW_US_FOR_MORE_UPDATES)}</Text>
  </div>
);
