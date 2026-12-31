export interface CropShape {
  /** Width divided by height. */
  aspectRatio: number;

  /** The biggest image Discord has a use for. */
  maxWidth: number;

  /** How the image is shown later, so people see what gets cut off. */
  outline: 'circle' | 'rounded' | 'rectangle';
}

const createWide = (width: number, height: number, aspectRatio = width / height): CropShape => ({
  aspectRatio,
  maxWidth: width,
  outline: 'rectangle',
});

export const cropShapes = {
  avatar: { aspectRatio: 1, maxWidth: 1024, outline: 'circle' },
  guildIcon: { aspectRatio: 1, maxWidth: 1024, outline: 'rounded' },
  banner: createWide(2400, 848, 17 / 6),
  guildBanner: createWide(2400, 1350),
  eventCover: createWide(2400, 960),
  homeHeader: createWide(2400, 600),
} satisfies Record<string, CropShape>;

export type CropShapeName = keyof typeof cropShapes;
