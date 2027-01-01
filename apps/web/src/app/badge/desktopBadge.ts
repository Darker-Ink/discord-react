import { intl, t } from '@discord-react/intl';

const SIZE = 32;
const COLOR = '#f23f43';
const DOT_RADIUS = 6;

/** Windows shows the picture very small, so there's only space for one digit. */
const getText = (count: number) => (count > 9 ? '9+' : String(count));

const drawOverlay = (count: number) => {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const center = SIZE / 2;

  canvas.width = SIZE;
  canvas.height = SIZE;

  if (!context) {
    return null;
  }

  context.fillStyle = COLOR;
  context.arc(center, center, center, 0, 2 * Math.PI);
  context.fill();

  context.fillStyle = '#fff';

  if (count < 0) {
    context.beginPath();
    context.arc(center, center, DOT_RADIUS, 0, 2 * Math.PI);
    context.fill();
  } else {
    context.font = `bold ${count > 9 ? 18 : 22}px sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(getText(count), center, center + 1);
  }

  return canvas.toDataURL();
};

/** What's unread on the icon in the dock or taskbar. -1 is a dot. */
export const showDesktopBadge = (count: number) => {
  const { desktop } = window;
  const hasOverlay = desktop?.platform === 'win32' && count !== 0;

  desktop?.window.setBadge({
    count,
    overlay: hasOverlay ? drawOverlay(count) : null,
    description: hasOverlay ? intl.string(t.NOTIFICATIONS) : '',
  });
};
