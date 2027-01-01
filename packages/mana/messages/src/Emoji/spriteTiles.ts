import type { EmojiSprite } from '../MessageComponents/resolvers';

// A tile of a big sheet that's drawn at another size isn't exactly on the pixels: it gets soft and shows the edge of
// the tile next to it. So the tile is cut out and scaled to the pixels it covers.

/** Emoji that show up together share one decoded sheet. */
const RELEASE_AFTER = 3_000;

interface Sheet {
  bitmap: Promise<ImageBitmap>;
  timer?: ReturnType<typeof setTimeout>;
}

const sheets = new Map<string, Sheet>();
const tiles = new Map<string, Promise<HTMLImageElement>>();

const openSheet = async (url: string) => {
  const response = await fetch(url);

  return createImageBitmap(await response.blob());
};

/** A decoded sheet takes 40 MB, so it's only here while tiles are cut out. */
const getSheet = (url: string) => {
  let sheet = sheets.get(url);

  if (sheet == null) {
    sheet = { bitmap: openSheet(url) };
    sheets.set(url, sheet);
  }

  clearTimeout(sheet.timer);

  sheet.timer = setTimeout(() => {
    sheets.delete(url);
    void sheet.bitmap.then((bitmap) => bitmap.close()).catch(() => {});
  }, RELEASE_AFTER);

  return sheet.bitmap;
};

/** How much of each source pixel is in a target pixel: `[source, share]`. */
const getShares = (from: number, to: number) => {
  const scale = from / to;

  return Array.from({ length: to }, (_, target) => {
    const start = target * scale;
    const end = start + scale;
    const shares: [source: number, share: number][] = [];

    for (let source = Math.floor(start); source < Math.min(from, Math.ceil(end - 1e-6)); source++) {
      shares.push([source, (Math.min(end, source + 1) - Math.max(start, source)) / scale]);
    }

    return shares;
  });
};

/** Each pixel is the average of what it covers, which is how a browser draws an SVG. */
const shrink = ({ data, width }: ImageData, size: number) => {
  const result = new ImageData(size, size);
  const shares = getShares(width, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let red = 0;
      let green = 0;
      let blue = 0;
      let alpha = 0;

      for (const [row, rowShare] of shares[y]) {
        for (const [column, columnShare] of shares[x]) {
          const from = (row * width + column) * 4;
          const weight = rowShare * columnShare * data[from + 3];

          red += data[from] * weight;
          green += data[from + 1] * weight;
          blue += data[from + 2] * weight;
          alpha += weight;
        }
      }

      if (alpha > 0) result.data.set([red / alpha, green / alpha, blue / alpha, alpha], (y * size + x) * 4);
    }
  }

  return result;
};

const createCanvas = (size: number) => {
  const canvas = new OffscreenCanvas(size, size);
  const context = canvas.getContext('2d', { willReadFrequently: true })!;

  context.imageSmoothingQuality = 'high';

  return { canvas, context };
};

const cutTile = async ({ url, column, row, columns }: EmojiSprite, size: number) => {
  const sheet = await getSheet(url);
  const cell = sheet.width / columns;
  const source = createCanvas(cell);

  source.context.drawImage(sheet, column * cell, row * cell, cell, cell, 0, 0, cell, cell);

  let { canvas } = source;

  if (size !== cell) {
    const target = createCanvas(size);

    if (size < cell) target.context.putImageData(shrink(source.context.getImageData(0, 0, cell, cell), size), 0, 0);
    else target.context.drawImage(source.canvas, 0, 0, size, size);

    ({ canvas } = target);
  }

  const image = new Image();

  image.src = URL.createObjectURL(await canvas.convertToBlob());
  await image.decode();

  return image;
};

/** A sprite sheet's tile as an image of its own, `size` device pixels wide. It stays loaded, so it shows at once. */
export const loadSpriteTile = (sprite: EmojiSprite, size: number) => {
  const key = [sprite.url, sprite.column, sprite.row, size].join(' ');
  let tile = tiles.get(key);

  if (tile == null) {
    tile = cutTile(sprite, size);
    tiles.set(key, tile);
    tile.catch(() => tiles.delete(key));
  }

  return tile.then((image) => image.src);
};
