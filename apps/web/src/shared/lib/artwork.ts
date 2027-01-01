import type { GraphicProps } from 'discord-mana';
import { getArtworkURL } from './cdn';

const artwork = (hash: string): GraphicProps => ({ type: 'image', src: getArtworkURL(hash) });

export const EMAIL_ARTWORK = artwork('88cde2b0ab4c8015cee8fdb8732b85b01df4fc78a75b3aa5e621539ea94b1803');
export const WARNING_ARTWORK = artwork('971d3a140aa11a3830346a83266ea28b2f4e586e9b4f02eed4315538f6a9ebbe');
export const STAGE_ARTWORK = artwork('ef7fa86f8c519fe9764867c1ba473ee1939292fddb2c897885aab732e3bd31d2');
export const DOWNLOAD_ARTWORK = artwork('40db7db5eefbabf36afe02e04e420d2306c57a91a34bebb7da82ca6bee9a8b2a');
export const COMMUNITY_ARTWORK = artwork('3956ff6cb15230c8f21653fee2a8cea719aebeb9dceda42ac326d0e4bccff159');
export const TERMS_ARTWORK = artwork('c92ddc6e60cbb4934debf8ee99ddd9be4bab2f0f3f66bccd2d672c128e3561b9');
