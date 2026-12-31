import { RAW_COLORS, ThemeTypes, type Theme } from '@discord-mana/tokens';

export interface ColorThemeStop {
  token: keyof typeof RAW_COLORS;
  /** Where in the gradient it is, in percent. */
  stop: number;
}

/** One of Discord's own color themes. */
export interface ColorTheme {
  /** What Discord saves in the user's settings (`BackgroundGradientPreset`). */
  id: number;
  name: string;
  theme: Theme;
  angle: number;
  colors: readonly ColorThemeStop[];
}

/** Discord's color themes in the order it shows them, except the Easter egg and the ones made for a campaign. */
export const COLOR_THEMES: readonly ColorTheme[] = [
  {
    id: 0,
    name: 'Mint Apple',
    theme: ThemeTypes.LIGHT,
    angle: 180,
    colors: [
      { token: 'BG_GRADIENT_MINT_APPLE_1', stop: 6.15 },
      { token: 'BG_GRADIENT_MINT_APPLE_2', stop: 48.7 },
      { token: 'BG_GRADIENT_MINT_APPLE_3', stop: 93.07 },
    ],
  },
  {
    id: 1,
    name: 'Citrus Sherbert',
    theme: ThemeTypes.LIGHT,
    angle: 180,
    colors: [
      { token: 'BG_GRADIENT_CITRUS_SHERBERT_1', stop: 31.1 },
      { token: 'BG_GRADIENT_CITRUS_SHERBERT_2', stop: 67.09 },
    ],
  },
  {
    id: 2,
    name: 'Retro Raincloud',
    theme: ThemeTypes.LIGHT,
    angle: 148.71,
    colors: [
      { token: 'BG_GRADIENT_RETRO_RAINCLOUD_1', stop: 5.64 },
      { token: 'BG_GRADIENT_RETRO_RAINCLOUD_2', stop: 26.38 },
      { token: 'BG_GRADIENT_RETRO_RAINCLOUD_2', stop: 49.92 },
      { token: 'BG_GRADIENT_RETRO_RAINCLOUD_1', stop: 73.12 },
    ],
  },
  {
    id: 3,
    name: 'Hanami',
    theme: ThemeTypes.LIGHT,
    angle: 38.08,
    colors: [
      { token: 'BG_GRADIENT_HANAMI_1', stop: 3.56 },
      { token: 'BG_GRADIENT_HANAMI_2', stop: 35.49 },
      { token: 'BG_GRADIENT_HANAMI_3', stop: 68.78 },
    ],
  },
  {
    id: 4,
    name: 'Sunrise',
    theme: ThemeTypes.LIGHT,
    angle: 154.19,
    colors: [
      { token: 'BG_GRADIENT_SUNRISE_1', stop: 8.62 },
      { token: 'BG_GRADIENT_SUNRISE_2', stop: 48.07 },
      { token: 'BG_GRADIENT_SUNRISE_3', stop: 76.04 },
    ],
  },
  {
    id: 5,
    name: 'Cotton Candy',
    theme: ThemeTypes.LIGHT,
    angle: 180.14,
    colors: [
      { token: 'BG_GRADIENT_COTTON_CANDY_1', stop: 8.5 },
      { token: 'BG_GRADIENT_COTTON_CANDY_2', stop: 94.28 },
    ],
  },
  {
    id: 6,
    name: 'LoFi Vibes',
    theme: ThemeTypes.LIGHT,
    angle: 179.52,
    colors: [
      { token: 'BG_GRADIENT_LOFI_VIBES_1', stop: 7.08 },
      { token: 'BG_GRADIENT_LOFI_VIBES_2', stop: 34.94 },
      { token: 'BG_GRADIENT_LOFI_VIBES_3', stop: 65.12 },
      { token: 'BG_GRADIENT_LOFI_VIBES_4', stop: 96.23 },
    ],
  },
  {
    id: 7,
    name: 'Desert Khaki',
    theme: ThemeTypes.LIGHT,
    angle: 38.99,
    colors: [
      { token: 'BG_GRADIENT_DESERT_KHAKI_1', stop: 12.92 },
      { token: 'BG_GRADIENT_DESERT_KHAKI_2', stop: 32.92 },
      { token: 'BG_GRADIENT_DESERT_KHAKI_3', stop: 52.11 },
    ],
  },
  {
    id: 8,
    name: 'Sunset',
    theme: ThemeTypes.DARK,
    angle: 141.68,
    colors: [
      { token: 'BG_GRADIENT_SUNSET_1', stop: 27.57 },
      { token: 'BG_GRADIENT_SUNSET_2', stop: 71.25 },
    ],
  },
  {
    id: 9,
    name: 'Chroma Glow',
    theme: ThemeTypes.DARK,
    angle: 128.92,
    colors: [
      { token: 'BG_GRADIENT_CHROMA_GLOW_1', stop: 3.94 },
      { token: 'BG_GRADIENT_CHROMA_GLOW_2', stop: 26.1 },
      { token: 'BG_GRADIENT_CHROMA_GLOW_3', stop: 39.82 },
      { token: 'BG_GRADIENT_CHROMA_GLOW_4', stop: 56.89 },
      { token: 'BG_GRADIENT_CHROMA_GLOW_5', stop: 76.45 },
    ],
  },
  {
    id: 10,
    name: 'Forest',
    theme: ThemeTypes.DARK,
    angle: 162.27,
    colors: [
      { token: 'BG_GRADIENT_FOREST_1', stop: 11.2 },
      { token: 'BG_GRADIENT_FOREST_2', stop: 29.93 },
      { token: 'BG_GRADIENT_FOREST_3', stop: 48.64 },
      { token: 'BG_GRADIENT_FOREST_4', stop: 67.85 },
      { token: 'BG_GRADIENT_FOREST_5', stop: 83.54 },
    ],
  },
  {
    id: 11,
    name: 'Crimson Moon',
    theme: ThemeTypes.DARK,
    angle: 64.92,
    colors: [
      { token: 'BG_GRADIENT_CRIMSON_MOON_1', stop: 16.17 },
      { token: 'BG_GRADIENT_CRIMSON_MOON_2', stop: 72 },
    ],
  },
  {
    id: 12,
    name: 'Midnight Blurple',
    theme: ThemeTypes.DARK,
    angle: 48.17,
    colors: [
      { token: 'BG_GRADIENT_MIDNIGHT_BLURPLE_1', stop: 11.21 },
      { token: 'BG_GRADIENT_MIDNIGHT_BLURPLE_2', stop: 61.92 },
    ],
  },
  {
    id: 13,
    name: 'Mars',
    theme: ThemeTypes.DARK,
    angle: 170.82,
    colors: [
      { token: 'BG_GRADIENT_MARS_1', stop: 14.61 },
      { token: 'BG_GRADIENT_MARS_2', stop: 74.62 },
    ],
  },
  {
    id: 14,
    name: 'Dusk',
    theme: ThemeTypes.DARK,
    angle: 180,
    colors: [
      { token: 'BG_GRADIENT_DUSK_1', stop: 12.84 },
      { token: 'BG_GRADIENT_DUSK_2', stop: 85.99 },
    ],
  },
  {
    id: 15,
    name: 'Under the Sea',
    theme: ThemeTypes.DARK,
    angle: 179.14,
    colors: [
      { token: 'BG_GRADIENT_UNDER_THE_SEA_1', stop: 1.91 },
      { token: 'BG_GRADIENT_UNDER_THE_SEA_2', stop: 48.99 },
      { token: 'BG_GRADIENT_UNDER_THE_SEA_3', stop: 96.35 },
    ],
  },
  {
    id: 17,
    name: 'Retro Storm',
    theme: ThemeTypes.DARK,
    angle: 148.71,
    colors: [
      { token: 'BG_GRADIENT_RETRO_STORM_1', stop: 5.64 },
      { token: 'BG_GRADIENT_RETRO_STORM_2', stop: 26.38 },
      { token: 'BG_GRADIENT_RETRO_STORM_2', stop: 49.92 },
      { token: 'BG_GRADIENT_RETRO_STORM_1', stop: 73.12 },
    ],
  },
  {
    id: 18,
    name: 'Neon Nights',
    theme: ThemeTypes.DARK,
    angle: 180,
    colors: [
      { token: 'BG_GRADIENT_NEON_NIGHTS_1', stop: 0 },
      { token: 'BG_GRADIENT_NEON_NIGHTS_2', stop: 50 },
      { token: 'BG_GRADIENT_NEON_NIGHTS_3', stop: 100 },
    ],
  },
  {
    id: 20,
    name: 'Strawberry Lemonade',
    theme: ThemeTypes.DARK,
    angle: 161.03,
    colors: [
      { token: 'BG_GRADIENT_STRAWBERRY_LEMONADE_1', stop: 18.79 },
      { token: 'BG_GRADIENT_STRAWBERRY_LEMONADE_2', stop: 49.76 },
      { token: 'BG_GRADIENT_STRAWBERRY_LEMONADE_3', stop: 80.72 },
    ],
  },
  {
    id: 21,
    name: 'Aurora',
    theme: ThemeTypes.DARK,
    angle: 239.16,
    colors: [
      { token: 'BG_GRADIENT_AURORA_1', stop: 10.39 },
      { token: 'BG_GRADIENT_AURORA_2', stop: 26.87 },
      { token: 'BG_GRADIENT_AURORA_3', stop: 48.31 },
      { token: 'BG_GRADIENT_AURORA_4', stop: 64.98 },
      { token: 'BG_GRADIENT_AURORA_5', stop: 92.5 },
    ],
  },
  {
    id: 19,
    name: 'Sepia',
    theme: ThemeTypes.DARK,
    angle: 69.98,
    colors: [
      { token: 'BG_GRADIENT_SEPIA_1', stop: 14.14 },
      { token: 'BG_GRADIENT_SEPIA_2', stop: 60.35 },
    ],
  },
  {
    id: 22,
    name: 'Blurple Twilight',
    theme: ThemeTypes.DARK,
    angle: 47.61,
    colors: [
      { token: 'BG_GRADIENT_BLURPLE_TWILIGHT_1', stop: 11.18 },
      { token: 'BG_GRADIENT_BLURPLE_TWILIGHT_2', stop: 64.54 },
    ],
  },
];

/** The theme that shows up after trying all the others. */
export const EASTER_EGG_THEME: ColorTheme = {
  id: 16,
  name: 'Memory Lane',
  theme: ThemeTypes.LIGHT,
  angle: 180,
  colors: [
    { token: 'BG_GRADIENT_EASTER_EGG_1', stop: 4 },
    { token: 'BG_GRADIENT_EASTER_EGG_2', stop: 96 },
  ],
};

export const getColorTheme = (id: number | null | undefined) =>
  id === EASTER_EGG_THEME.id ? EASTER_EGG_THEME : COLOR_THEMES.find((theme) => theme.id === id);

export const getColorThemeGradient = ({ angle, colors }: ColorTheme) =>
  `linear-gradient(${angle}deg, ${colors.map(({ token, stop }) => `${RAW_COLORS[token]} ${stop}%`).join(', ')})`;
