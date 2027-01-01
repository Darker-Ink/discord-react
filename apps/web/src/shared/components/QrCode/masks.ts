import type { QrModules } from './encodeQrCode';

/** Patterns that are laid over the content, so there are no big empty or full areas. */
export const MASKS: ((row: number, column: number) => boolean)[] = [
  (row, column) => (row + column) % 2 === 0,
  (row) => row % 2 === 0,
  (_, column) => column % 3 === 0,
  (row, column) => (row + column) % 3 === 0,
  (row, column) => (Math.floor(row / 2) + Math.floor(column / 3)) % 2 === 0,
  (row, column) => ((row * column) % 2) + ((row * column) % 3) === 0,
  (row, column) => (((row * column) % 2) + ((row * column) % 3)) % 2 === 0,
  (row, column) => (((row + column) % 2) + ((row * column) % 3)) % 2 === 0,
];

const countMatches = (items: boolean[], text: string) => {
  return [
    ...items
      .map((isDark) => (isDark ? '1' : '0'))
      .join('')
      .matchAll(new RegExp(`(?=${text})`, 'g')),
  ].length;
};

/** How many of the eight around it have the same color. */
const countAlike = (modules: QrModules, row: number, column: number) => {
  const nearby = [-1, 0, 1].flatMap((down) => [-1, 0, 1].map((right) => modules[row + down]?.[column + right]));

  return nearby.filter((color) => color === modules[row][column]).length - 1;
};

const isSquare = (modules: QrModules, row: number, column: number) => {
  const color = modules[row][column];
  const others = [modules[row + 1]?.[column], modules[row][column + 1], modules[row + 1]?.[column + 1]];

  return others.every((other) => other === color);
};

/**
 * How hard the code would be to scan. It doesn't count exactly like the standard, but like Discord, so the same text
 * gets the same code.
 */
export const getPenalty = (modules: QrModules) => {
  const columns = modules.map((_, column) => modules.map((row) => row[column]));
  const all = modules.flat();
  const balance = Math.abs((100 * all.filter(Boolean).length) / all.length - 50) * 2;

  // What looks like the squares in the corners.
  const finders = [...modules, ...columns].reduce((sum, line) => sum + countMatches(line, '1011101'), 0);

  const areas = modules.flatMap((line, row) => {
    return line.map((_, column) => {
      const alike = countAlike(modules, row, column);

      return (alike > 5 ? alike - 2 : 0) + (isSquare(modules, row, column) ? 3 : 0);
    });
  });

  return areas.reduce((sum, penalty) => sum + penalty, finders * 40 + balance);
};
