/** The picture is looked at in this many pixels across. */
const SIZE = 32;

/** Colors whose channels differ by less than this count as the same. */
const STEP = 32;

const loadPicture = async (url: string) => {
  const image = new Image();

  image.crossOrigin = 'anonymous';
  image.src = url;
  await image.decode();

  return image;
};

/** The color that a picture has most of, as `r g b`. */
export const getPictureColor = async (url: string) => {
  const image = await loadPicture(url);
  const context = Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }).getContext('2d');

  if (!context) {
    return null;
  }

  context.drawImage(image, 0, 0, SIZE, SIZE);

  const { data } = context.getImageData(0, 0, SIZE, SIZE);
  const groups = new Map<string, number[][]>();

  for (let index = 0; index < data.length; index += 4) {
    const color = [...data.slice(index, index + 3)];
    const key = color.map((value) => Math.floor(value / STEP)).join();

    groups.set(key, [...(groups.get(key) ?? []), color]);
  }

  const [largest] = [...groups.values()].sort((first, second) => second.length - first.length);

  return [0, 1, 2]
    .map((channel) => Math.round(largest.reduce((sum, color) => sum + color[channel], 0) / largest.length))
    .join(' ');
};
