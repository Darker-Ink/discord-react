/** Where the files of older versions are, for pages that were opened before the newest version. */
export const BUCKET = 'inkcord-assets';

const COMPRESSED = /\.(js|css|svg)$/;

/** Text is stored compressed, which takes a quarter of the space. */
export const isCompressed = (path: string) => COMPRESSED.test(path);

/** `assets/index-abc.js` is stored as `assets/index-abc.js.gz`. */
export const getKey = (path: string) => (isCompressed(path) ? `${path}.gz` : path);
