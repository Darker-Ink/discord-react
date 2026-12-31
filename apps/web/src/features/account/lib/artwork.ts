import type { GraphicProps } from 'discord-mana';

const image = (name: string): GraphicProps => ({
  type: 'image',
  src: `https://cdn.discordapp.com/assets/content/${name}.svg`,
});

/** Discord's own illustrations, loaded from its CDN like the ones in discord-mana. */
export const EMAIL_ARTWORK = image('88cde2b0ab4c8015cee8fdb8732b85b01df4fc78a75b3aa5e621539ea94b1803');
export const SCAM_ALERT_ARTWORK = image('971d3a140aa11a3830346a83266ea28b2f4e586e9b4f02eed4315538f6a9ebbe');
