import faviconUrl from '@/app/assets/favicon.ico';

/** The biggest one in the icon file. */
const SIZE = 256;

const HEIGHT = 0.6 * SIZE;
const TOP = SIZE - HEIGHT;

const COLOR = '#d00';
const TEXT_COLOR = '#fff';

/** A circle for one character. Longer text makes it wider, mostly to the left. */
const getShape = (length: number) => {
  const left = 0.4 * SIZE;
  const radius = HEIGHT / 2;

  if (length === 1) {
    const circle = new Path2D();

    circle.arc(left + radius, TOP + radius, radius, 0, 2 * Math.PI);

    return { center: left + radius, path: circle };
  }

  const [offset, scale] = length === 2 ? [0.4, 1.4] : [0.65, 1.65];
  const start = left - offset * HEIGHT;
  const end = start + scale * HEIGHT;
  const middle = TOP + radius;

  const path = new Path2D(
    `M${start + radius} ${TOP} H${end - radius} Q${end} ${TOP} ${end} ${middle}` +
      `Q${end} ${SIZE} ${end - radius} ${SIZE} H${start + radius}` +
      `Q${start} ${SIZE} ${start} ${middle} Q${start} ${TOP} ${start + radius} ${TOP}`,
  );

  return { center: (start + end) / 2, path };
};

const getText = (count: number) => {
  if (count < 0) {
    return '•';
  }

  return count > 999 ? `${Math.min(Math.floor(count / 1000), 9)}k+` : String(count);
};

const drawBadge = (context: CanvasRenderingContext2D, count: number) => {
  const { center, path } = getShape(String(Math.abs(count)).length);

  context.fillStyle = COLOR;
  context.fill(path);

  context.fillStyle = TEXT_COLOR;
  context.textAlign = 'center';
  context.font = `bold ${Math.floor(HEIGHT * (count > 99 ? 0.85 : 1))}px sans-serif`;
  context.fillText(getText(count), Math.floor(center), Math.floor(SIZE - (count > 999 ? 0.2 : 0.15) * HEIGHT));
};

const loadIcon = async () => {
  const icon = new Image();

  icon.src = faviconUrl;
  await icon.decode();

  return icon;
};

let icon: ReturnType<typeof loadIcon> | undefined;
let shownCount = 0;

/** Draws it like the library that Discord uses for it. -1 is a dot. */
export const drawFaviconBadge = async (count: number) => {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  const context = document.createElement('canvas').getContext('2d');

  shownCount = count;

  if (!link || !context || window.desktop) {
    return;
  }

  if (count === 0) {
    link.href = faviconUrl;

    return;
  }

  icon ??= loadIcon();
  const image = await icon;

  // Another one was started while the icon was loading.
  if (shownCount !== count) {
    return;
  }

  context.canvas.width = SIZE;
  context.canvas.height = SIZE;
  context.drawImage(image, 0, 0, SIZE, SIZE);
  drawBadge(context, count);

  link.href = context.canvas.toDataURL('image/png');
};
