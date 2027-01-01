import { app, screen, type BrowserWindow, type Rectangle } from 'electron';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const MIN_WIDTH = 940;
export const MIN_HEIGHT = 500;

/** This much of the window has to be on a screen, so that the user can get hold of it. */
const MARGIN = 32;

interface SavedWindow {
  bounds: Rectangle;
  isMaximized: boolean;
}

const getPath = () => join(app.getPath('userData'), 'window.json');

const isVisible = ({ x, y, width, height }: Rectangle) => {
  return screen.getAllDisplays().some(({ workArea: area }) => {
    return (
      x + width > area.x + MARGIN &&
      x < area.x + area.width - MARGIN &&
      y + height > area.y + MARGIN &&
      y < area.y + area.height - MARGIN
    );
  });
};

/** Where the window was the last time. Null when it has never been open, or was on a screen that's gone. */
export const getSavedWindow = (): SavedWindow | null => {
  try {
    const { bounds, isMaximized } = JSON.parse(readFileSync(getPath(), 'utf8')) as SavedWindow;
    const width = Math.max(MIN_WIDTH, bounds.width);
    const height = Math.max(MIN_HEIGHT, bounds.height);

    return isVisible({ ...bounds, width, height }) ? { bounds: { ...bounds, width, height }, isMaximized } : null;
  } catch {
    return null;
  }
};

export const saveWindow = (window: BrowserWindow) => {
  const saved: SavedWindow = { bounds: window.getNormalBounds(), isMaximized: window.isMaximized() };

  try {
    writeFileSync(getPath(), JSON.stringify(saved));
  } catch (error) {
    console.error("Can't save where the window is", error);
  }
};
