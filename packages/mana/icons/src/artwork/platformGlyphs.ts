const leagueoflegends = new URL('../assets/connections/leagueoflegends-glyph.svg', import.meta.url).href;
const playstation = new URL('../assets/connections/playstation-glyph.svg', import.meta.url).href;
const roblox = new URL('../assets/connections/roblox-glyph.svg', import.meta.url).href;
const spotify = new URL('../assets/connections/spotify-glyph.svg', import.meta.url).href;
const twitch = new URL('../assets/connections/twitch-glyph.svg', import.meta.url).href;
const xbox = new URL('../assets/connections/xbox-glyph.svg', import.meta.url).href;
const youtube = new URL('../assets/connections/youtube-glyph.svg', import.meta.url).href;

const PLATFORM_GLYPHS: Record<string, string> = {
  leagueoflegends,
  playstation,
  roblox,
  spotify,
  twitch,
  xbox,
  youtube,
};

/** A platform's logo in one color, to mask with (the client's `whiteSVG`). */
export const getPlatformGlyphURL = (platform: string) => PLATFORM_GLYPHS[platform] ?? null;

/** What Xbox games show, since they come without a picture. The logo of the connection is another one. */
export const XBOX_ACTIVITY_IMAGE = new URL('../assets/connections/xbox-sphere.png', import.meta.url).href;
